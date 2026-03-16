export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  likes?: number;
  reactions?: Record<string, number>;
}

export interface Pin {
  id: string;
  x: number; // % of image width
  y: number; // % of image height
  number: number;
  comments: Comment[];
  resolved: boolean;
  priority?: "critical" | "major" | "minor";
}

export interface ProjectVersion {
  id: string;
  number: number;
  imageUrl: string;
  pins: Pin[];
  createdAt: string;
  changeNote?: string; // "Fixed logo size, adjusted typography"
}

export interface Project {
  id: string;
  name: string;
  token: string;
  imageUrl: string;       // mirrors currentVersion.imageUrl
  createdAt: string;
  lastActivityAt: string;
  pins: Pin[];            // mirrors currentVersion.pins
  status: "pending" | "in-review" | "approved";
  clientEmail?: string;
  description?: string;
  version: number;        // current version number
  versions: ProjectVersion[];
  dueDate?: string;
  viewCount: number;
}

export interface ToastItem {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
}

export interface ActivityItem {
  id: string;
  projectId: string;
  projectName: string;
  author: string;
  action: "commented" | "resolved" | "approved" | "uploaded";
  createdAt: string;
}
