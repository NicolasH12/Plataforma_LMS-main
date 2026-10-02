'use client';

import { useState } from 'react';
import { FileText, X } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface Attachment {
  id: string;
  name: string;
  url: string;
}

interface PdfViewerProps {
  attachments: Attachment[];
}

export function PdfViewer({
  attachments,
}: PdfViewerProps) {
  const [selectedPdf, setSelectedPdf] =
    useState<Attachment | null>(null);

  if (!attachments || attachments.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-green-200 bg-white shadow-sm">

      {/* ENCABEZADO */}

      <div className="border-b border-green-100 bg-green-50 px-5 py-4">
        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
            <FileText className="h-5 w-5 text-green-700" />
          </div>

          <div>
            <h2 className="font-semibold text-green-900">
              Material de estudio
            </h2>

            <p className="text-sm text-green-700">
              Consulta los documentos de este capítulo.
            </p>
          </div>

        </div>
      </div>

      {/* LISTA DE PDFs */}

      <div className="space-y-2 p-5">

        {attachments.map((attachment) => (
          <button
            key={attachment.id}
            type="button"
            onClick={() => setSelectedPdf(attachment)}
            className="
              flex
              w-full
              items-center
              gap-3
              rounded-lg
              border
              border-green-100
              bg-white
              p-4
              text-left
              transition
              hover:border-green-300
              hover:bg-green-50
            "
          >

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100">
              <FileText className="h-5 w-5 text-green-700" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">
                {attachment.name}
              </p>

              <p className="text-xs text-green-600">
                Ver documento PDF
              </p>
            </div>

          </button>
        ))}

      </div>

      {/* VISOR */}

      {selectedPdf && (
        <div className="border-t border-green-100">

          {/* BARRA SUPERIOR */}

          <div className="flex items-center justify-between gap-4 border-b border-green-100 bg-green-50 px-4 py-3">

            <div className="flex min-w-0 items-center gap-2">

              <FileText className="h-5 w-5 shrink-0 text-green-700" />

              <span className="truncate text-sm font-medium text-green-900">
                {selectedPdf.name}
              </span>

            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedPdf(null)}
              className="shrink-0 text-green-700 hover:bg-green-100 hover:text-green-900"
            >
              <X className="mr-1 h-4 w-4" />
              Cerrar
            </Button>

          </div>

          {/* PDF */}

          <div className="h-[750px] w-full bg-gray-100">

            <iframe
              src={`${selectedPdf.url}#toolbar=0`}
              title={selectedPdf.name}
              className="h-full w-full border-0"
            />

          </div>

        </div>
      )}

    </div>
  );
}