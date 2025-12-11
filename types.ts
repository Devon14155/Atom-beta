
export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  dueDate?: number; // Timestamp
  priority: 'low' | 'medium' | 'high' | 'urgent';
  projectId?: string;
  tags: string[];
  subtasks?: Subtask[];
  createdAt: number;
  reminderOffset?: number; // Milliseconds before due date
  reminderFired?: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  status: 'active' | 'completed' | 'archived';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: number;
  createdAt: number;
  tags?: string[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: number;
  endDate: number;
  allDay: boolean;
  location?: string;
  type: 'work' | 'personal' | 'other';
}

export interface AppSettings {
  id: 'settings';
  theme: 'light' | 'dark';
  onboardingComplete: boolean;
  userName: string;
  aiConfig?: AIConfig;
  lastCheck?: number;
}

// --- AI HUB V3 TYPES ---

export type AIProvider = 'openai' | 'anthropic' | 'gemini' | 'ollama';
export type AIModel = 
  | 'gpt-5.1-preview' 
  | 'gpt-4-turbo' 
  | 'claude-3-opus' 
  | 'claude-3-5-sonnet-20240620' 
  | 'gemini-3-pro-preview' 
  | 'gemini-2.5-flash'
  | 'llama-3.1-local';

export type AIPersona = 'general' | 'student' | 'developer' | 'executive' | 'researcher' | 'creative';

export interface AIConfig {
  provider: AIProvider;
  model: string; // Changed to string to support custom local model names
  apiKey: string;
  temperature: number;
  maxTokens: number;
  enableCache?: boolean;
  persona?: AIPersona; // New: Personalization
  baseUrl?: string; // New: For Ollama or OpenAI proxies
}

export interface AIAttachment {
    id: string;
    name: string;
    type: 'file' | 'image';
    content: string; // Text content or Base64
    size: number;
}

export interface AIMessage {
  id: string;
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  timestamp: number;
  agentUsed?: string;
  toolCalls?: AIToolCall[];
  toolResult?: string;
  cost?: number; // Estimated token cost
  attachments?: AIAttachment[];
  status?: 'sending' | 'sent' | 'error' | 'queued'; // Added 'queued'
}

export interface AIToolCall {
  id: string;
  function: {
    name: string;
    arguments: string; // JSON string
  };
}

export interface AISession {
  id: string;
  title: string;
  mode: 'chat' | 'research' | 'professor' | 'studio' | 'pipeline';
  createdAt: number;
  updatedAt: number;
  messages: AIMessage[];
  pinned: boolean;
  contextSummary?: string;
  totalCost?: number;
}

export interface AIMemoryBlock {
  id: string;
  type: 'short_term' | 'long_term' | 'procedural' | 'episodic';
  content: string;
  tags: string[];
  createdAt: number;
  lastAccessedAt: number;
  decayRate: number; // 0.0 to 1.0
  relevanceScore?: number;
  confidence?: number; // New: 0.0 to 1.0
}

export interface AIActionLog {
  id: string;
  timestamp: number;
  agent: string;
  action: string;
  status: 'success' | 'failure' | 'blocked';
  details: string;
  latency?: number;
}

export interface KnowledgeNode {
  id: string;
  type: 'task' | 'project' | 'note' | 'concept' | 'person' | 'source';
  label: string;
  entityId?: string; // Links to real DB item
  x?: number; // Visual coordinates
  y?: number;
  velocity?: { x: number, y: number };
}

export interface KnowledgeEdge {
  source: string;
  target: string;
  relation: 'depends_on' | 'related_to' | 'part_of' | 'author_of' | 'cites';
  weight?: number;
}

export interface KnowledgeGraph {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
}

export interface SmartPanelData {
    relevantTasks: Task[];
    relevantMemories: AIMemoryBlock[];
    knowledgeGraphNodes: KnowledgeNode[];
}

export type CollectionName = 'tasks' | 'projects' | 'events' | 'settings' | 'ai_sessions' | 'ai_memory' | 'ai_logs' | 'ai_graph' | 'ocr_history' | 'notebooks' | 'presentations' | 'flashcards' | 'llm_cache' | 'boards' | 'ai_queue' | 'dead_letter_queue' | 'sys_locks';

// --- OCR SPECIFIC TYPES ---

export type OCRStatus = 'idle' | 'processing' | 'extracting_pages' | 'sending_to_model' | 'completed' | 'error';

export interface OCRPage {
    pageNumber: number;
    text: string;
}

export interface OCRResult {
    id: string;
    fileName: string;
    timestamp: number;
    fullText: string;
    pages: OCRPage[];
    confidence: number;
    modelUsed: string;
    processingTimeMs: number;
}

export interface OCRHistoryItem extends OCRResult {
    // Extends result for DB storage
}

// --- PROFESSOR AGENT TYPES ---

export interface QuizQuestion {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
}

export interface Quiz {
    id: string;
    topic: string;
    difficulty: 'easy' | 'medium' | 'hard';
    questions: QuizQuestion[];
    generatedAt: number;
}

export interface StudyPlanModule {
    week: number;
    title: string;
    description?: string;
    topics: string[];
    labs?: string[];
    resources?: string[];
    deliverables?: string[];
}

export interface StudyPlan {
    id: string;
    topic: string;
    summary?: string;
    targetLevel?: string;
    modules: StudyPlanModule[];
    generatedAt: number;
}

// New: Spaced Repetition
export interface Flashcard {
    id: string;
    deckId: string;
    front: string;
    back: string;
    interval: number; // Days until next review
    repetitions: number;
    easeFactor: number;
    nextReview: number; // Timestamp
}

// --- RESEARCH AGENT TYPES ---

export interface ResearchFinding {
    claim: string;
    source: string;
    confidence: 'high' | 'medium' | 'low';
}

// --- NOTEBOOK AGENT TYPES ---

export interface NotebookEntry {
    id: string;
    title: string;
    content: string; // Markdown
    summary?: string;
    findings?: ResearchFinding[];
    tags: string[];
    createdAt: number;
    updatedAt: number;
}

// --- CREATIVE AGENT TYPES (GAMMA-STYLE) ---

export interface Slide {
    id: string;
    title: string;
    layout: 'title' | 'bullets' | 'split' | 'image-center' | 'quote';
    content: {
        heading?: string;
        bullets?: string[];
        text?: string;
        imagePrompt?: string; // For generative image placeholder
    };
    notes?: string;
}

export interface Presentation {
    id: string;
    title: string;
    theme: 'modern' | 'dark' | 'corporate' | 'playful';
    slides: Slide[];
    createdAt: number;
}

// --- NEW: CACHING & PIPELINES ---

export interface LLMCacheEntry {
    id: string; // Hash of prompt+model
    promptHash: string;
    response: any;
    timestamp: number;
    model: string;
}

export type PipelineStepType = 'research' | 'extract' | 'plan' | 'create_slides' | 'summary';

export interface PipelineStep {
    id: string;
    type: PipelineStepType;
    input?: string; // If null, takes from previous step
    status: 'pending' | 'running' | 'completed' | 'failed';
    output?: any;
}

export interface PipelineRun {
    id: string;
    name: string;
    steps: PipelineStep[];
    status: 'idle' | 'running' | 'completed' | 'failed';
    createdAt: number;
}

// --- ATOM BOARD TYPES (V3.1) ---

export type BoardItemType = 'note' | 'text' | 'image' | 'file' | 'ai-cluster' | 'agent-node' | 'path' | 'debate';

// Debate Content Structure
export interface DebateContent {
    topic: string;
    perspectiveA: string; // Name of Persona A
    perspectiveB: string; // Name of Persona B
    responseA?: string;
    responseB?: string;
    synthesis?: string;
    status: 'idle' | 'running' | 'complete';
}

export interface BoardItem {
    id: string;
    type: BoardItemType;
    x: number;
    y: number;
    width: number;
    height: number;
    content: any; // Text string, Image URL, DebateContent, or Object based on type
    points?: {x: number, y: number}[]; // For 'path' type strokes
    color?: string;
    strokeWidth?: number; // New: Stroke width for paths
    selected?: boolean;
    zIndex?: number;
    connections?: string[]; // IDs of connected items
}

// NEW: Explicit Connection Type
export interface BoardConnection {
    id: string;
    sourceId: string;
    targetId: string;
    label?: string;
    type: 'straight' | 'curve';
    arrowEnd: boolean; // True for ordered linking
}

export interface BoardView {
    x: number;
    y: number;
    scale: number;
}

export interface Board {
    id: string;
    title: string;
    items: BoardItem[];
    connections?: BoardConnection[]; // Added connections array
    view: BoardView;
    createdAt: number;
    updatedAt: number;
    thumbnail?: string; // Base64 preview
}

// Visual Orchestration Types
export interface AgentFlowNode {
    id: string;
    type: 'trigger' | 'agent' | 'action';
    label: string;
    x: number;
    y: number;
    config: any;
    status?: 'idle' | 'running' | 'success' | 'error';
}

export interface AgentFlowEdge {
    id: string;
    source: string;
    target: string;
}

export interface AgentFlow {
    nodes: AgentFlowNode[];
    edges: AgentFlowEdge[];
}

// --- OFFLINE QUEUE TYPES ---

export type AIRequestType = 'chat' | 'image' | 'ocr' | 'pipeline' | 'embedding';

export interface AIQueueItem {
    id: string;
    type: AIRequestType;
    payload: any; // Context, messages, or image data
    createdAt: number;
    status: 'pending' | 'processing' | 'failed' | 'completed';
    retryCount: number;
    error?: string;
    relatedEntityId?: string; // e.g. sessionId or boardId
    payloadHash?: string; // Added for deduplication
    nextAttemptAt?: number;
}

export interface DeadLetterItem extends AIQueueItem {
    failedAt: number;
    finalError: string;
}
