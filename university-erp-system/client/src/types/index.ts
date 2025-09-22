// User and Authentication Types
export interface User {
  id: number;
  email: string;
  role: 'student' | 'faculty' | 'admin' | 'staff';
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
  
  // Student specific fields
  student_id?: string;
  s_first_name?: string;
  s_last_name?: string;
  course?: string;
  semester?: number;
  
  // Faculty specific fields
  faculty_id?: string;
  f_first_name?: string;
  f_last_name?: string;
  department?: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

export interface LoginRequest {
  email?: string;
  studentId?: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  role: string;
  studentId?: string;
  facultyId?: string;
  firstName: string;
  lastName: string;
  phone?: string;
  course?: string;
  semester?: number;
  department?: string;
}

// Dashboard Types
export interface DashboardData {
  studentInfo?: StudentInfo;
  facultyInfo?: FacultyInfo;
  attendanceSummary?: AttendanceSummary;
  upcomingClasses?: ClassSchedule[];
  recentResults?: Result[];
  feeStatus?: FeeStatus;
  todayClasses?: ClassSchedule[];
  activeSessions?: AttendanceSession[];
  coursesTaught?: Course[];
  pendingResults?: Exam[];
  statistics?: SystemStatistics;
  todayAttendance?: TodayAttendance;
  recentActivities?: RecentActivity[];
  feeCollection?: FeeCollection;
}

export interface StudentInfo {
  id: number;
  user_id: number;
  student_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  course: string;
  semester: number;
  batch_year: number;
  profile_image?: string;
  last_login?: string;
}

export interface FacultyInfo {
  id: number;
  user_id: number;
  faculty_id: string;
  first_name: string;
  last_name: string;
  email: string;
  department: string;
  designation: string;
  phone?: string;
  office_room?: string;
  last_login?: string;
}

// Attendance Types
export interface AttendanceSummary {
  total_classes: number;
  present_count: number;
  attendance_percentage: number;
}

export interface AttendanceSession {
  id: number;
  schedule_id: number;
  session_date: string;
  start_time: string;
  end_time?: string;
  session_code: string;
  is_active: boolean;
  course_name: string;
  course_code: string;
}

export interface AttendanceRecord {
  id: number;
  session_id: number;
  student_id: number;
  status: 'present' | 'absent' | 'late';
  marked_at: string;
  biometric_verified: boolean;
  session_date: string;
  course_name: string;
  course_code: string;
}

// Schedule Types
export interface ClassSchedule {
  id: number;
  course_id: number;
  faculty_id: number;
  day_of_week: string;
  start_time: string;
  end_time: string;
  room_number: string;
  semester: number;
  batch_year: number;
  is_active: boolean;
  course_name: string;
  course_code: string;
  first_name?: string;
  last_name?: string;
}

// Course Types
export interface Course {
  id: number;
  course_code: string;
  course_name: string;
  department: string;
  credits: number;
  semester: number;
  description?: string;
  batch_year?: number;
}

// Exam and Results Types
export interface Exam {
  id: number;
  course_id: number;
  exam_name: string;
  exam_type: 'midterm' | 'final' | 'quiz' | 'assignment' | 'practical';
  exam_date: string;
  start_time: string;
  duration_minutes: number;
  total_marks: number;
  room_number?: string;
  instructions?: string;
  semester: number;
  batch_year: number;
  course_name: string;
  course_code: string;
}

export interface Result {
  id: number;
  exam_id: number;
  student_id: number;
  marks_obtained?: number;
  grade?: string;
  remarks?: string;
  is_published: boolean;
  graded_by?: number;
  graded_at?: string;
  exam_name: string;
  total_marks: number;
  course_name: string;
  course_code: string;
}

// Fee Types
export interface FeeStatus {
  id: number;
  course: string;
  semester: number;
  academic_year: string;
  tuition_fee: number;
  laboratory_fee: number;
  library_fee: number;
  sports_fee: number;
  other_fees: number;
  total_fee: number;
  total_paid: number;
}

export interface FeePayment {
  id: number;
  student_id: number;
  fee_structure_id: number;
  amount_paid: number;
  payment_date: string;
  payment_method: 'online' | 'cash' | 'cheque' | 'card';
  transaction_id?: string;
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded';
  receipt_number: string;
  remarks?: string;
}

// Library Types
export interface LibraryBook {
  id: number;
  isbn?: string;
  title: string;
  author?: string;
  publisher?: string;
  publication_year?: number;
  category?: string;
  total_copies: number;
  available_copies: number;
  shelf_location?: string;
  description?: string;
}

export interface LibraryTransaction {
  id: number;
  book_id: number;
  student_id: number;
  issue_date: string;
  due_date: string;
  return_date?: string;
  fine_amount: number;
  status: 'issued' | 'returned' | 'overdue' | 'lost';
}

// Hostel Types
export interface HostelRoom {
  id: number;
  block_id: number;
  room_number: string;
  room_type: 'single' | 'double' | 'triple' | 'quad';
  capacity: number;
  current_occupancy: number;
  monthly_rent: number;
  facilities?: string;
}

export interface HostelAllocation {
  id: number;
  student_id: number;
  room_id: number;
  allocation_date: string;
  checkout_date?: string;
  status: 'active' | 'checkout' | 'transferred';
  monthly_rent: number;
}

// System Types
export interface SystemStatistics {
  totalUsers: number;
  totalStudents: number;
  totalFaculty: number;
  totalCourses: number;
}

export interface TodayAttendance {
  present_students: number;
  total_sessions: number;
}

export interface RecentActivity {
  activity_type: string;
  user_name: string;
  role: string;
  activity_time: string;
}

export interface FeeCollection {
  total_collected: number;
  students_paid: number;
}

// AI Assistant Types
export interface ChatMessage {
  id: string;
  message: string;
  response: string;
  timestamp: string;
  type: 'user' | 'assistant';
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Form Types
export interface FormError {
  field: string;
  message: string;
}

// Theme Types
export interface ThemeConfig {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}