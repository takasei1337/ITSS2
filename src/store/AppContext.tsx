import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createInitialState, publicProjects as seedPublicProjects, seedCommunityShares, seedTeamDiscussions } from "../data/seedData";
import { normalizeMoodLabel } from "../data/mockResponses";
import type {
  AnonymousPost,
  AppState,
  EmpathyResponse,
  Project,
  TeamDiscussionPost,
  UnderstandingRating,
} from "../types";
import { getDefaultTaskGuide } from "../utils/project";

const STORAGE_KEY = "project-compass.state.v2";

type AppContextValue = {
  state: AppState;
  publicProjects: Project[];
  currentProject: Project | null;
  selectProject: (projectId: string | null) => void;
  createProject: (project: Project) => void;
  updateProject: (projectId: string, changes: Partial<Project>) => void;
  deleteProject: (projectId: string) => void;
  setAnonymousPost: (post: AnonymousPost | null) => void;
  setResponses: (responses: EmpathyResponse[]) => void;
  updateResponse: (responseId: string, changes: Partial<EmpathyResponse>) => void;
  setRating: (rating: UnderstandingRating | null) => void;
  rateResponse: (responseId: string, rating: UnderstandingRating) => void;
  sharePostToTeam: (post: AnonymousPost) => void;
  unsharePostFromTeam: (sourcePostId: string) => void;
  addTeamComment: (discussionId: string, authorName: string, content: string) => void;
  toggleTeamCommentHelpful: (discussionId: string, commentId: string) => void;
  addCommunityComment: (shareId: string, authorName: string, content: string) => void;
  toggleCommunityCommentHelpful: (shareId: string, commentId: string) => void;
  setReturnTo: (path: string) => void;
  resetData: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

function normalizeProject(project: Project): Project {
  return {
    ...project,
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
  };
}

function loadState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createInitialState();
    const parsed = JSON.parse(saved) as AppState;
    const base = createInitialState();
    const anonymousPosts = Array.isArray(parsed.anonymousPosts) ? parsed.anonymousPosts : [];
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
      anonymousPosts,
      ratingsHistory: Array.isArray(parsed.ratingsHistory) ? parsed.ratingsHistory : [],
      teamDiscussions: Array.isArray(parsed.teamDiscussions)
        ? parsed.teamDiscussions
        : structuredClone(seedTeamDiscussions),
      communityShares: [...missingFromCommunity, ...baseCommunityShares],
    };
  } catch {
    return createInitialState();
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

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
      selectProject(projectId) {
        setState((current) => ({ ...current, currentProjectId: projectId }));
      },
      createProject(project) {
        setState((current) => ({
          ...current,
          projects: [normalizeProject(project), ...current.projects],
          currentProjectId: project.id,
        }));
      },
      updateProject(projectId, changes) {
        setState((current) => ({
          ...current,
          projects: current.projects.map((project) =>
            project.id === projectId
              ? { ...project, ...changes, updatedAt: "Vừa cập nhật" }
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
          const nextPosts = [post, ...existing.filter((item) => item.id !== post.id)];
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
            communityShares: nextCommunity,
          };
        });
      },
      setResponses(responses) {
        setState((current) => ({ ...current, responses }));
      },
      updateResponse(responseId, changes) {
        setState((current) => ({
          ...current,
          responses: current.responses.map((response) =>
            response.id === responseId ? { ...response, ...changes } : response
          ),
        }));
      },
      setRating(rating) {
        setState((current) => ({ ...current, rating }));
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
      sharePostToTeam(post) {
        setState((current) => {
          const existing = current.teamDiscussions ?? [];
          const alreadyShared = existing.some((item) => item.sourcePostId === post.id);
          const nextDiscussions: TeamDiscussionPost[] = alreadyShared
            ? existing
            : [
                {
                  id: `team-post-${Date.now()}`,
                  sourcePostId: post.id,
                  projectId: post.projectId,
                  projectName: post.projectName,
                  authorAlias: "Thành viên ẩn danh",
                  topic: post.topic,
                  content: post.content,
                  desiredResponse: post.desiredResponse,
                  relatedTaskTitle: post.relatedTaskTitle,
                  createdAt: "Vừa chia sẻ",
                  isOwn: true,
                  comments: [],
                },
                ...existing,
              ];

          return {
            ...current,
            anonymousPost:
              current.anonymousPost?.id === post.id
                ? { ...current.anonymousPost, shareWithTeam: true }
                : current.anonymousPost,
            anonymousPosts: (current.anonymousPosts ?? []).map((item) =>
              item.id === post.id ? { ...item, shareWithTeam: true } : item
            ),
            teamDiscussions: nextDiscussions,
          };
        });
      },
      unsharePostFromTeam(sourcePostId) {
        setState((current) => ({
          ...current,
          anonymousPost:
            current.anonymousPost?.id === sourcePostId
              ? { ...current.anonymousPost, shareWithTeam: false }
              : current.anonymousPost,
          anonymousPosts: (current.anonymousPosts ?? []).map((item) =>
            item.id === sourcePostId ? { ...item, shareWithTeam: false } : item
          ),
          teamDiscussions: (current.teamDiscussions ?? []).filter(
            (item) => item.sourcePostId !== sourcePostId && item.id !== sourcePostId
          ),
        }));
      },
      addTeamComment(discussionId, authorName, content) {
        const trimmed = content.trim();
        if (!trimmed) return;
        setState((current) => ({
          ...current,
          teamDiscussions: (current.teamDiscussions ?? []).map((item) =>
            item.id === discussionId
              ? {
                  ...item,
                  comments: [
                    ...item.comments,
                    {
                      id: `team-comment-${Date.now()}`,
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
        setState((current) => ({
          ...current,
          communityShares: (current.communityShares ?? []).map((item) =>
            item.id === shareId
              ? {
                  ...item,
                  comments: [
                    ...item.comments,
                    {
                      id: `community-comment-${Date.now()}`,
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
        setState(createInitialState());
      },
    }),
    [state, combinedPublicProjects]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
