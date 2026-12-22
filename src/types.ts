export type ScreenId = "S02" | "S03" | "S04" | "S05" | "S06" | "S07" | "S08";
export type ProjectStatus = "setup" | "in_progress" | "blocked" | "review" | "completed";
export type RequirementPriority = "must" | "should" | "could" | "wont";
export type TaskStatus = "todo" | "doing" | "review" | "done";

export type Requirement = {
  fromTemplate?: boolean;
  id: string;
  title: string;
  description?: string;
  priority: RequirementPriority;
  successCriteria?: string;
};

export type Task = {
  editedGuide?: Partial<Record<"howToSteps" | "acceptanceCriteria" | "beginnerTip", boolean>>;
  fromTemplate?: boolean;
  id: string;
  requirementId?: string;
  title: string;
  description?: string;
  howToSteps?: string[];
  acceptanceCriteria?: string;
  beginnerTip?: string;
  weekLabel?: string;
  suggestionSource?: string;
  assigneeName?: string;
  status: TaskStatus;
  previousStatus?: Exclude<TaskStatus, "done">;
  priority: "low" | "medium" | "high";
  dueDate?: string;
  blocked?: boolean;
};

export type TechnologyChoices = {
  frontend?: string;
  backend?: string;
  database?: string;
  hosting?: string;
  note?: string;
};

export type CompletionState = {
  requirements: boolean;
  responsive: boolean;
  criticalBugs: boolean;
  guide: boolean;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  problemStatement: string;
  targetUsers: string;
  objective: string;
  projectType: string;
  field: string;
  memberCount: string;
  expectedDuration: string;
  knownSkills: string[];
  knownSkillsNote?: string;
  memberSkills?: string;
  deferred?: Partial<Record<"S03" | "S04", boolean>>;
  requirementDraft?: Pick<Requirement, "title" | "priority">;
  referenceProjectId?: string;
  assigneeNames: string;
  targetDate?: string;
  status: ProjectStatus;
  currentScreen: ScreenId;
  updatedAt: string;
  requirements: Requirement[];
  technologies: TechnologyChoices;
  tasks: Task[];
  completion: CompletionState;
  lessons?: string;
  feedback?: string;
  isPublic?: boolean;
  verified?: boolean;
  githubUrl?: string;
  sourceSummary?: string;
  courseName?: string;
  authorGroup?: string;
  starterRoadmap?: string[];
  outcomeSummary?: string;
};

export type AnonymousPost = {
  id: string;
  projectId?: string;
  projectName?: string;
  topic: string;
  content: string;
  desiredResponse: "listen" | "encourage" | "perspective" | "action";
  relatedTaskTitle?: string;
  shareWithTeam?: boolean;
  removedFromTeam?: boolean;
  createdAt: string;
};

export type SimilarExperience = {
  id: string;
  topic: string;
  situation: string;
  lesson: string;
  keywords: string[];
};

export type ResponseRatingSummary = {
  score: 1 | 2 | 3 | 4 | 5;
  note?: string;
  ratedAt: string;
};

export type EmpathyResponse = {
  id: string;
  postId: string;
  content: string;
  responseType: "validation" | "encouragement" | "perspective" | "action";
  matchedTopic?: string;
  helpful: boolean;
  reported: boolean;
  rating?: ResponseRatingSummary;
};

export type UnderstandingRating = {
  score: 1 | 2 | 3 | 4 | 5;
  note?: string;
  responseId?: string;
  postId?: string;
  responseContent?: string;
  responseType?: EmpathyResponse["responseType"];
  ratedAt?: string;
};

export type TeamComment = {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
  helpful?: boolean;
};

export type TeamDiscussionPost = {
  id: string;
  sourcePostId?: string;
  projectId?: string;
  projectName?: string;
  authorAlias: string;
  topic?: string;
  content: string;
  desiredResponse?: AnonymousPost["desiredResponse"];
  relatedTaskTitle?: string;
  createdAt: string;
  isOwn?: boolean;
  hiddenFromTeam?: boolean;
  comments: TeamComment[];
};

export type CommunitySharePost = {
  id: string;
  mood: string;
  content: string;
  createdAt: string;
  comments: TeamComment[];
};

export type AppState = {
  projects: Project[];
  currentProjectId: string | null;
  anonymousPost: AnonymousPost | null;
  anonymousPosts?: AnonymousPost[];
  responses: EmpathyResponse[];
  rating: UnderstandingRating | null;
  ratingsHistory?: UnderstandingRating[];
  teamDiscussions?: TeamDiscussionPost[];
  communityShares?: CommunitySharePost[];
  returnTo: string;
};
