import { t } from "../i18n";
import { createContext, useContext, useEffect, useMemo, useState, useRef, useCallback, type ReactNode } from "react";
import { createInitialState, publicProjects as seedPublicProjects, seedCommunityShares, seedTeamDiscussions } from "../data/seedData";
import { createMockResponses, normalizeMoodLabel } from "../data/mockResponses";
import type {
  AnonymousPost,
  AppState,
  EmpathyResponse,
  Project,
  TeamDiscussionPost,
  UnderstandingRating,
} from "../types";
import { getDefaultTaskGuide, getProjectDisplayStatus, mergeEditedRows } from "../utils/project";

const STORAGE_KEY = "project-compass.state.v2";

type AppContextValue = {
  state: AppState;
  publicProjects: Project[];
  currentProject: Project | null;
  selectProject: (projectId: string | null, screen?: Project["currentScreen"]) => void;
  createProject: (project: Project) => void;
  updateProject: (projectId: string, changes: Partial<Project>) => void;
  deleteProject: (projectId: string) => void;
  setAnonymousPost: (post: AnonymousPost | null) => void;
  updateResponse: (responseId: string, changes: Partial<EmpathyResponse>) => void;
  rateResponse: (responseId: string, rating: UnderstandingRating) => void;
  createTeamPost: (projectId: string, content: string) => void;
  restoreTeamPost: (id: string) => void;
  unsharePostFromTeam: (id: string) => void;
  addTeamComment: (discussionId: string, authorName: string, content: string) => void;
  toggleTeamCommentHelpful: (discussionId: string, commentId: string) => void;
  addCommunityComment: (shareId: string, authorName: string, content: string) => void;
  toggleCommunityCommentHelpful: (shareId: string, commentId: string) => void;
  setReturnTo: (path: string) => void;
  resetData: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

function syncProgress(project: Project): Project {
  const tasks = project.tasks.map(task =>
    task.status === "done" && task.blocked ? { ...task, blocked: false } : task
  );
  return { ...project, tasks, status: getProjectDisplayStatus(project) };
}

function normalizeProject(project: Project): Project {
  return syncProgress({
    ...project,
    deferred: project.deferred ?? {},
    knownSkills: Array.isArray(project.knownSkills) ? project.knownSkills : [],
    tasks: Array.isArray(project.tasks)
      ? project.tasks.map((task) => {
          const fallback = getDefaultTaskGuide(task.title, task.requirementId);
          return {
            ...task,
            howToSteps: task.howToSteps?.length ? task.howToSteps : fallback.howToSteps,
            acceptanceCriteria: task.acceptanceCriteria || fallback.acceptanceCriteria,
            beginnerTip: task.beginnerTip || fallback.beginnerTip,
          };
        })
      : [],
  });
}

function loadState(raw: string | null): AppState {
  try {
    const saved = raw;
    if (!saved) return createInitialState();
    const parsed = JSON.parse(saved) as AppState;
    const base = createInitialState();
    const anonymousPosts = (parsed.anonymousPosts ?? []).filter(post => post.id !== "sample-post");
    const anonymousPost = parsed.anonymousPost?.id === "sample-post" ? null : parsed.anonymousPost;
    const ratings = parsed.ratingsHistory ?? [];
    const savedResponses = new Map((parsed.responses ?? []).map(response => [response.id, response]));
    const responses = anonymousPosts.flatMap(post => createMockResponses(post).map(template => {
      const saved = savedResponses.get(template.id) ?? template;
      const rating = ratings.find(item => item.responseId === saved.id);
      return rating && !saved.rating ? {
        ...saved, content: rating.responseContent ?? saved.content,
        rating: { score: rating.score, note: rating.note, ratedAt: rating.ratedAt ?? post.createdAt },
      } : saved;
    }));
    const baseCommunityShares = Array.isArray(parsed.communityShares)
      ? parsed.communityShares
      : structuredClone(seedCommunityShares);
    const existingCommunityIds = new Set(baseCommunityShares.map((item) => item.id));
    const missingFromCommunity = anonymousPosts
      .filter((item) => item.id !== "sample-post" && !existingCommunityIds.has(item.id))
      .map((item) => ({
        id: item.id,
        mood: normalizeMoodLabel(item.topic),
        content: item.content,
        createdAt: "Vừa chia sẻ",
        comments: [],
      }));
    return {
      ...base,
      ...parsed,
      projects: Array.isArray(parsed.projects) ? parsed.projects.map(normalizeProject) : base.projects,
      anonymousPost,
      anonymousPosts,
      responses,
      ratingsHistory: Array.isArray(parsed.ratingsHistory) ? parsed.ratingsHistory : [],
      teamDiscussions: Array.isArray(parsed.teamDiscussions)
        ? parsed.teamDiscussions
        : structuredClone(seedTeamDiscussions),
      communityShares: [...missingFromCommunity, ...baseCommunityShares],
    };
  } catch {
    throw new Error("Không đọc được dữ liệu đã lưu. Hãy kiểm tra dữ liệu trước khi tiếp tục.");
  }
}

type Update = (current: AppState) => AppState;

export function AppProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return { raw, data: loadState(raw), error: false };
    } catch {
      return { raw: null, data: createInitialState(), error: true };
    }
  });
  const snapshot = useRef(initial);
  const [state, render] = useState(initial.data);
  const readLatest = useCallback(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (snapshot.current.raw !== raw) snapshot.current = { raw, data: loadState(raw), error: false };
    return snapshot.current.data;
  }, []);
  const [saveError, setSaveError] = useState(false);
  const latest = useRef(state);
  const pending = useRef(0);

  // Navigation belongs to this tab even when another tab opens a different project or post.
  const refresh = useCallback(() => {
    if (pending.current) return;
    const shared = readLatest();
    const local = latest.current;
    latest.current = {
      ...shared,
      currentProjectId: local.currentProjectId,
      returnTo: local.returnTo,
      anonymousPost: shared.anonymousPosts?.find(post => post.id === local.anonymousPost?.id) ?? null,
    };
    render(latest.current);
  }, [readLatest]);

  useEffect(() => {
    const receive = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) refresh();
    };
    window.addEventListener("storage", receive);
    return () => window.removeEventListener("storage", receive);
  }, [refresh]);

  const setState = useCallback((update: Update) => {
    // Apply immediately for controlled inputs, then replay just this action against
    // the newest snapshot while holding the origin-wide lock.
    latest.current = update(latest.current);
    render(latest.current);
    pending.current++;
    const commit = () => {
      try {
        const next = update(readLatest());
        const raw = JSON.stringify(next);
        localStorage.setItem(STORAGE_KEY, raw);
        snapshot.current = { raw, data: next, error: false };
        setSaveError(false);
      } catch {
        setSaveError(true);
        return;
      } finally {
        pending.current--;
      }
      if (!pending.current) refresh();
    };
    if (navigator.locks) void navigator.locks.request(STORAGE_KEY, commit);
    else commit();
  }, [refresh, readLatest]);

  const combinedPublicProjects = useMemo(() => {
    const userPublic = state.projects
      .filter((project) => project.isPublic)
      .map((project) => ({
        ...project,
        verified: project.verified ?? project.status === "completed",
        authorGroup: project.authorGroup || "Dự án của tôi (Công khai)",
      }));
    const userIds = new Set(userPublic.map((project) => project.id));
    return [...userPublic, ...seedPublicProjects.filter((project) => !userIds.has(project.id))];
  }, [state.projects]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      publicProjects: combinedPublicProjects,
      currentProject: state.projects.find((project) => project.id === state.currentProjectId) ?? null,
      selectProject(projectId, screen) {
        setState(current => ({
          ...current, currentProjectId: projectId,
          projects: screen ? current.projects.map(project =>
            project.id === projectId ? { ...project, currentScreen: screen } : project
          ) : current.projects,
        }));
      },
      createProject(project) {
        setState((current) => ({
          ...current,
          projects: [normalizeProject(project), ...current.projects],
          currentProjectId: project.id,
        }));
      },
      updateProject(projectId, changes) {
        const before = state.projects.find(project => project.id === projectId);
        setState((current) => ({
          ...current,
          projects: current.projects.map((project) =>
            project.id === projectId
              ? syncProgress({
                  ...project, ...changes, updatedAt: "Vừa cập nhật",
                  tasks: changes.tasks && before
                    ? mergeEditedRows(before.tasks, changes.tasks, project.tasks) : project.tasks,
                  requirements: changes.requirements && before
                    ? mergeEditedRows(before.requirements, changes.requirements, project.requirements) : project.requirements,
                })
              : project
          ),
        }));
      },
      deleteProject(projectId) {
        setState((current) => ({
          ...current,
          projects: current.projects.filter((project) => project.id !== projectId),
          currentProjectId: current.currentProjectId === projectId ? null : current.currentProjectId,
        }));
      },
      setAnonymousPost(post) {
        setState((current) => {
          if (!post) {
            return { ...current, anonymousPost: null };
          }
          const existing = current.anonymousPosts ?? [];
          const isNewPost = post.id !== "sample-post" && !existing.some((item) => item.id === post.id);
          const nextPosts = isNewPost ? [post, ...existing] : existing;
          const existingCommunity = current.communityShares ?? [];
          const nextCommunity = isNewPost && !existingCommunity.some((item) => item.id === post.id)
            ? [
                {
                  id: post.id,
                  mood: normalizeMoodLabel(post.topic),
                  content: post.content,
                  createdAt: "Vừa chia sẻ",
                  comments: [],
                },
                ...existingCommunity,
              ]
            : existingCommunity;
          return {
            ...current,
            anonymousPost: post,
            anonymousPosts: nextPosts,
            responses: isNewPost ? [...current.responses, ...createMockResponses(post)] : current.responses,
            communityShares: nextCommunity,
          };
        });
      },
      updateResponse(responseId, changes) {
        setState((current) => ({
          ...current,
          responses: current.responses.map((response) =>
            response.id === responseId ? { ...response, ...changes } : response
          ),
        }));
      },
      rateResponse(responseId, rating) {
        const ratedAt = rating.ratedAt ?? new Date().toISOString();
        setState((current) => {
          const targetResponse = current.responses.find((item) => item.id === responseId);
          const fullRating: UnderstandingRating = {
            ...rating,
            responseId,
            postId: rating.postId ?? targetResponse?.postId ?? current.anonymousPost?.id,
            responseContent: rating.responseContent ?? targetResponse?.content,
            responseType: rating.responseType ?? targetResponse?.responseType,
            ratedAt,
          };

          const existingHistory = current.ratingsHistory ?? [];
          const hasExisting = existingHistory.some((item) => item.responseId === responseId);
          const nextHistory = hasExisting
            ? existingHistory.map((item) => (item.responseId === responseId ? fullRating : item))
            : [fullRating, ...existingHistory];

          return {
            ...current,
            rating: fullRating,
            ratingsHistory: nextHistory,
            responses: current.responses.map((item) =>
              item.id === responseId
                ? {
                    ...item,
                    rating: {
                      score: fullRating.score,
                      note: fullRating.note,
                      ratedAt,
                    },
                  }
                : item
            ),
          };
        });
      },
      createTeamPost(projectId, content) {
        const post: TeamDiscussionPost = {
          id: "team-post-" + Date.now(), projectId, content: content.trim(),
          authorAlias: "Thành viên ẩn danh", isOwn: true, comments: [],
          createdAt: new Date().toLocaleString("vi-VN"),
        };
        setState(current => {
          if (!post.content || !current.projects.some(p => p.id === projectId)) return current;
          return { ...current, teamDiscussions: [post, ...(current.teamDiscussions ?? [])] };
        });
      },
      restoreTeamPost(id) {
        setState(current => ({
          ...current,
          teamDiscussions: (current.teamDiscussions ?? []).map(post =>
            post.id === id && post.isOwn ? { ...post, hiddenFromTeam: false } : post),
        }));
      },
      unsharePostFromTeam(id) {
        setState(current => ({
          ...current,
          teamDiscussions: (current.teamDiscussions ?? []).map(item =>
            item.id === id && item.isOwn ? { ...item, hiddenFromTeam: true } : item
          ),
        }));
      },
      addTeamComment(discussionId, authorName, content) {
        const trimmed = content.trim();
        if (!trimmed) return;
        const commentId = "team-comment-" + Date.now();
        setState((current) => ({
          ...current,
          teamDiscussions: (current.teamDiscussions ?? []).map((item) =>
            item.id === discussionId
              ? {
                  ...item,
                  comments: [
                    ...item.comments,
                    {
                      id: commentId,
                      authorName: authorName.trim() || "Thành viên ẩn danh",
                      content: trimmed,
                      createdAt: "Vừa xong",
                      helpful: false,
                    },
                  ],
                }
              : item
          ),
        }));
      },
      toggleTeamCommentHelpful(discussionId, commentId) {
        setState((current) => ({
          ...current,
          teamDiscussions: (current.teamDiscussions ?? []).map((item) =>
            item.id === discussionId
              ? {
                  ...item,
                  comments: item.comments.map((comment) =>
                    comment.id === commentId ? { ...comment, helpful: !comment.helpful } : comment
                  ),
                }
              : item
          ),
        }));
      },
      addCommunityComment(shareId, authorName, content) {
        const trimmed = content.trim();
        if (!trimmed) return;
        const commentId = "community-comment-" + Date.now();
        setState((current) => ({
          ...current,
          communityShares: (current.communityShares ?? []).map((item) =>
            item.id === shareId
              ? {
                  ...item,
                  comments: [
                    ...item.comments,
                    {
                      id: commentId,
                      authorName: authorName.trim() || "Thành viên ẩn danh",
                      content: trimmed,
                      createdAt: "Vừa xong",
                      helpful: false,
                    },
                  ],
                }
              : item
          ),
        }));
      },
      toggleCommunityCommentHelpful(shareId, commentId) {
        setState((current) => ({
          ...current,
          communityShares: (current.communityShares ?? []).map((item) =>
            item.id === shareId
              ? {
                  ...item,
                  comments: item.comments.map((comment) =>
                    comment.id === commentId ? { ...comment, helpful: !comment.helpful } : comment
                  ),
                }
              : item
          ),
        }));
      },
      setReturnTo(path) {
        setState((current) => ({ ...current, returnTo: path }));
      },
      resetData() {
        setState(() => createInitialState());
      },
    }),
    [state, combinedPublicProjects]
  );

  if (initial.error) return <p role="alert">{t("Không đọc được dữ liệu đã lưu. Hãy kiểm tra quyền truy cập bộ nhớ trình duyệt rồi tải lại trang.")}</p>;
  return <AppContext.Provider value={value}>
    {saveError && <div role="alert" className="inline-alert warning">{t("Không lưu được thay đổi. Hãy kiểm tra dung lượng trình duyệt.")}</div>}
    {children}
  </AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
