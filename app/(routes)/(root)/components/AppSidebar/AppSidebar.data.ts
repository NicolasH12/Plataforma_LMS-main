import {
  BookOpen,
  ChartArea,
  GraduationCap,
  Home,
  ListChecks,
  NotepadText,
  Shield,
} from 'lucide-react';

export const routes = [
  {
    label: 'Inicio',
    href: '/',
    icon: Home,
  },
  {
    label: 'Mis cursos',
    href: '/my-courses',
    icon: BookOpen,
  },
  {
    label: 'Mis notas',
    href: '/notas',
    icon: NotepadText,
  },
];

export const routesTeacher = [
  {
    label: 'Cursos',
    href: '/teacher',
    icon: GraduationCap,
  },
  {
    label: 'Entregas',
    href: '/teacher/submissions',
    icon: ListChecks,
  },
  {
    label: 'Analíticas',
    href: '/teacher/analytics',
    icon: ChartArea,
  },
];

export const routesAdmin = [
  {
    label: 'Admin',
    href: '/admin',
    icon: Shield,
  },
];
