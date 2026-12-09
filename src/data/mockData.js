export const LOGIN_TYPES = [
  'HOS',
  'PL',
  'FACULTY',
  'STUDENT',
  'PLACEMENT',
  'FS OFFICE',
  'REGISTRAR OFFICE',
  'ELEARNING',
];

export const CDAC_COURSES = [
  { code: 'DAC', fullName: 'PG-DAC (Advanced Computing)', duration: '24 Weeks', accent: '#1d4ed8' },
  { code: 'DBDA', fullName: 'PG-DBDA (Big Data Analytics)', duration: '24 Weeks', accent: '#0284c7' },
  { code: 'DITISS', fullName: 'PG-DITISS (IT Infrastructure & Security)', duration: '24 Weeks', accent: '#7c3aed' },
  { code: 'PG-DGI', fullName: 'PG-DGI (Geoinformatics)', duration: '24 Weeks', accent: '#059669' },
  { code: 'DVLS', fullName: 'PG-DVLSI (VLSI Design)', duration: '24 Weeks', accent: '#d97706' },
  { code: 'DESD', fullName: 'PG-DESD (Embedded Systems Design)', duration: '24 Weeks', accent: '#dc2626' },
  { code: 'PG-DAI', fullName: 'PG-DAI (Artificial Intelligence)', duration: '24 Weeks', accent: '#4f46e5' },
];

export const DEFAULT_COURSE_META = {
  courseId: 'PGCPAC-02/24-08-2026-06-02-2027',
  courseName: 'PGCPAC',
  batchName: '02',
  durationFrom: '2026-08-24',
  durationTo: '2027-02-06',
  rollNumber: '265002038',
  studentName: 'Yash Jain',
};

export const BATCH_STUDENTS = [
  'Yash Jain (265002038)',
  'Aarav Sharma (265002001)',
  'Ananya Verma (265002008)',
  'Rohan Gupta (265002019)',
  'Priya Nair (265002027)',
  'Siddharth Mishra (265002044)',
];

export const COURSE_MATERIALS_INITIAL = [
  {
    id: 1,
    rollNo: '265002038',
    titleAuthor: 'Core Java & Enterprise Architecture — Cay S. Horstmann',
    dateIssued: '2026-08-28',
    issuedBy: 'Dr. R. K. Sharma (Library / Lab)',
    status: 'Issued',
  },
  {
    id: 2,
    rollNo: '265002038',
    titleAuthor: 'Operating Systems & Linux Internals — Abraham Silberschatz',
    dateIssued: '2026-09-04',
    issuedBy: 'Prof. Meenakshi Iyer',
    status: 'Issued',
  },
  {
    id: 3,
    rollNo: '265002038',
    titleAuthor: 'Database Management & SQL Tuning Lab Manual — C-DAC Noida',
    dateIssued: '2026-09-18',
    issuedBy: 'School of IT Resource Desk',
    status: 'Issued',
  },
  {
    id: 4,
    rollNo: '265002038',
    titleAuthor: 'Web Programming (React, Node.js & REST) Workbook — C-DAC Press',
    dateIssued: '2026-10-12',
    issuedBy: 'Prof. Vivek Kulkarni',
    status: 'Returned',
  },
];

export const INITIAL_DESKTOP_ALLOCATIONS = [
  {
    id: 1,
    courseId: DEFAULT_COURSE_META.courseId,
    courseName: 'PGCPAC',
    batchName: '02',
    date: '2026-08-26',
    user1: 'Yash Jain (265002038)',
    user2: 'Rohan Gupta (265002019)',
    keyboardSr: 'KB-LOGI-99421',
    mouseSr: 'MS-LOGI-88210',
    hddRam: '1TB NVMe SSD / 16GB DDR4',
    monitorSr: 'MON-DELL-2419H-772',
    cpuSr: 'CPU-HP-ELITE-5041',
    pmDate1: '2026-10-15',
    pmDate2: '2026-10-15',
  },
];

export const INITIAL_LAPTOP_ALLOCATIONS = [
  {
    id: 1,
    courseId: DEFAULT_COURSE_META.courseId,
    courseName: 'PGCPAC',
    batchName: '02',
    date: '2026-09-02',
    userName: 'Yash Jain (265002038)',
    laptopSr: 'LTP-CDAC-ND-2026-0418',
    modelMake: 'Dell Latitude 5440 — Intel Core i7 13th Gen / 16GB RAM / 512GB SSD',
  },
];

export const ATTENDANCE_MONTHS = [
  { value: '2026-08', label: 'August 2026', workingDays: 6, present: 6, late: 0 },
  { value: '2026-09', label: 'September 2026', workingDays: 22, present: 21, late: 1 },
  { value: '2026-10', label: 'October 2026', workingDays: 21, present: 19, late: 1 },
  { value: '2026-11', label: 'November 2026', workingDays: 20, present: 18, late: 0 },
  { value: '2026-12', label: 'December 2026', workingDays: 22, present: 21, late: 1 },
];

export const FEEDBACK_WEIGHTAGES = [
  { label: 'Excellent', value: 5 },
  { label: 'Very Good', value: 4 },
  { label: 'Good', value: 3 },
  { label: 'Average', value: 2 },
  { label: 'Unsatisfactory', value: 1 },
];

export const FEEDBACK_QUESTIONS = [
  { id: 'q1', num: 'Q 1.', text: 'Are you satisfied with the cleanliness of classrooms, restrooms, and common areas?' },
  { id: 'q2', num: 'Q 2.', text: 'How satisfied are you with the Fan, Air Condition, ventilation and lighting in classrooms?' },
  { id: 'q3', num: 'Q 3.', text: 'How satisfied are you with the condition of furniture In the Classroom?' },
  { id: 'q4', num: 'Q 4.', text: 'Are you satisfied with the quality of drinking water facilities?' },
  { id: 'q5', num: 'Q 5.', text: 'How satisfied are you with the canteen facilities?' },
  { id: 'q6', num: 'Q 6.', text: 'How satisfied are you with the internet connectivity on campus?' },
];

export const PASS_OUT_YEARS = Array.from({ length: 22 }, (_, i) => String(2027 - i));
