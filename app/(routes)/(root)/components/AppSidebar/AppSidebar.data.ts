import { BookOpen, ChartArea, GraduationCap, Home, Settings2, SquareTerminal } from "lucide-react";


export const routes = [
        {
            label: "Home",
            href: "/",
            icon: Home
        },
        {
            label: "Cursos",
            href: "/courses",
            icon: SquareTerminal
        },
        {
            label: "Mis cursos",
            href: "/my-courses",
            icon: BookOpen
        },
        {
            label: "Ajustes",
            href: "/settings",
            icon: Settings2
        },


    ]

export const routesTeacher = [
    {
        label: "Cursos",
        href: "/teacher",
        icon: GraduationCap
    },
    {
        label: "Analíticas",
        href: "/analytics",
        icon: ChartArea
    },

]