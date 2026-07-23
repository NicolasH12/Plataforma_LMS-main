"use client";

import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { SubmissionWithRelations } from "./types";

interface GradeSubmissionModalProps {
  submission: SubmissionWithRelations;
}

export function GradeSubmissionModal({
  submission,
}: GradeSubmissionModalProps) {
  const [loading, setLoading] = useState(false);

  const [score, setScore] = useState(
    submission.score?.toString() ?? ""
  );

  const [feedback, setFeedback] = useState(
    submission.feedback ?? ""
  );

  const handleSave = async () => {
    try {
      setLoading(true);

      await axios.patch(
        `/api/submission/${submission.id}`,
        {
          score: Number(score),
          feedback,
        }
      );

      toast.success("Calificación guardada");
    } catch (error) {
      console.error(error);

      toast.error("No fue posible guardar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog>

      <DialogTrigger asChild>

        <Button>
          Calificar
        </Button>

      </DialogTrigger>

      <DialogContent className="max-w-2xl">

        <DialogHeader>

          <DialogTitle>
            Calificar entrega
          </DialogTitle>

        </DialogHeader>

        <div className="space-y-6">

          <div>

            <p className="font-semibold mb-2">
              Estudiante
            </p>

            <p>
              {submission.user.name}
            </p>

            <p className="text-sm text-gray-500">
              {submission.user.email}
            </p>

          </div>

          <div>

            <p className="font-semibold mb-2">
              Archivo entregado
            </p>

            <a
              href={submission.fileUrl ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-600 underline"
            >
              {submission.fileName}
            </a>

          </div>

          <div>

            <p className="font-semibold mb-2">
              Nota
            </p>

            <Input
              type="number"
              value={score}
              onChange={(e) =>
                setScore(e.target.value)
              }
            />

          </div>

          <div>

            <p className="font-semibold mb-2">
              Retroalimentación
            </p>

            <Textarea
              rows={5}
              value={feedback}
              onChange={(e) =>
                setFeedback(e.target.value)
              }
            />

          </div>

          <Button
            className="w-full"
            disabled={loading}
            onClick={handleSave}
          >
            Guardar calificación
          </Button>

        </div>

      </DialogContent>

    </Dialog>
  );
}