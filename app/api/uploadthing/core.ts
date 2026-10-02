import { auth } from "@clerk/nextjs/server";
import { createUploadthing, type FileRouter } from "uploadthing/next";

const f = createUploadthing();

export const ourFileRouter = {
  // ==========================================
  // SUBIDA DE IMÁGENES
  // ==========================================
  imageUploader: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  }).onUploadComplete(async ({ file }) => {
    console.log("Imagen subida:", file);
  }),

  // ==========================================
  // SUBIDA DE VIDEOS
  // ==========================================
  chapterVideo: f({
    video: {
      maxFileSize: "512GB",
      maxFileCount: 1,
    },
  }).onUploadComplete(async ({ file }) => {
    console.log("Video subido:", file);
  }),

  // ==========================================
  // SUBIDA DE TAREAS
  // ==========================================
  assignmentUploader: f({
    image: {
      maxFileSize: "8MB",
      maxFileCount: 1,
    },

    pdf: {
      maxFileSize: "16MB",
      maxFileCount: 1,
    },

    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
      maxFileSize: "16MB",
      maxFileCount: 1,
    },

    "application/msword": {
      maxFileSize: "16MB",
      maxFileCount: 1,
    },
  }).onUploadComplete(async ({ file }) => {
    console.log("Archivo subido:", file);

    return {
      url: file.url,
      key: file.key,
      name: file.name,
    };
  }),

  // ==========================================
  // SUBIDA DE PDFs PARA LOS CAPÍTULOS
  // ==========================================
  pdfUploader: f({
    pdf: {
      maxFileSize: "32MB",
      maxFileCount: 1,
    },
  })
    .middleware(async () => {
      const { userId } = await auth();

      if (!userId) {
        throw new Error("No autorizado");
      }

      return {
        userId,
      };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("PDF subido:", file.ufsUrl);

      return {
        uploadedBy: metadata.userId,
        url: file.ufsUrl,
        name: file.name,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;