import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { FormsCreateCourse } from "../FormsCreateCourse"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
export default function Header() {
  return (
    <div className="mx-6 my-4 rounded-lg border bg-white border-gray-200">
      <div className="flex items-center justify-between px-6 py-4">
        <h1 className="text-2xl text-gray-900 font-semibold">Modo Profesor</h1>

        <Dialog>
          <DialogTrigger asChild>
            <Button>
            Crear Curso
            <Plus/>
            </Button>
            </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Crear Curso</DialogTitle>
              <FormsCreateCourse />
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
