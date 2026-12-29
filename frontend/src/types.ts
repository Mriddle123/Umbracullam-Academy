export type Tier = 'public' | 'member' | 'admin';
export interface Discipline { id: string; name: string; short: string; color: string; scope: string }
export interface Software { id: string; name: string }
export interface ElementInfo { id: string; trade: string; name: string; summary: string; specs: [string, string][]; rules: string[] }
export interface Section { id: string; title: string; body: string; items: [string, string][]; visibility: Tier }
export interface Step { text: string; layers?: string[]; callouts?: string[]; focus?: string[]; show?: string[]; hide?: string[]; camera?: string; upto?: number; reveal?: boolean; explode?: number }
export type Visual =
  | { type: 'cover' | 'scene'; scene: string; camera: string; layers: string[]; show?: string[]; hide?: string[]; focus?: string[]; explode?: number }
  | { type: 'drawing' | 'calc'; name: string }
  | { type: 'compare'; name: string; scene: string; camera: string; layers: string[]; left: string; right: string }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'flow'; nodes: [string, string][] }
  | { type: 'question'; question: string; options: string[]; answer: number }
  | { type: 'section' };
export type Transition = 'fade' | 'push' | 'zoom' | 'none';
export interface Slide { id: string; title: string; steps: Step[]; visual: Visual; takeaway: string; notes: string; ref?: string; duration: number; transition: Transition; animate: boolean; visibility: Tier }
export interface Module { id: string; title: string; visibility: Tier; lessons: string[]; slides: Slide[]; locked?: boolean }
export type Mode = 'B2C' | 'B2B';
export interface Course {
  id: string; discipline: string; title: string; summary: string; software: string[]; level: 'Beginner' | 'Intermediate' | 'Advanced'; hours: number; modes: Mode[]; visibility: Tier; complete: boolean;
  versions: string; prerequisites: string[]; outcomes: string[]; deliverables: string[]; certification: string; careers: string[]; modules: Module[];
}
export interface Content { version: number; disciplines: Discipline[]; software: Software[]; elements: ElementInfo[]; sections: Section[]; courses: Course[] }
export type InquiryStatus = 'new' | 'contacted' | 'scheduled' | 'closed';
export interface InquiryInput { mode: Mode; disciplines: string[]; software: string[]; experience: string; role: string; company: string; teamSize: number | null; name: string; email: string; phone: string; demo: boolean; preferredTime: string; message: string }
export interface Inquiry extends InquiryInput { id: string; status: InquiryStatus; createdAt: string }
export interface CourseStats { courseId: string; launches: number; averageProgress: number }
export type EntityKind = 'courses' | 'modules' | 'slides' | 'sections';
