'use client';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { SearchStudentsProps } from './SearchStudentsProps.types';

export function SearchStudent({
  students,
  value,
  onSelect,
}: SearchStudentsProps) {
  return (
    <Combobox
      items={students.map((student) => student.name)}
      value={value}
      onValueChange={(selectedName) => {
        const selectedStudent = students.find(
          (student) => student.name === selectedName,
        );
        if (selectedStudent) {
          onSelect?.(selectedStudent.id);
        }
      }}
    >
      <ComboboxInput placeholder="Selecciona un estudiante" />

      <ComboboxContent>
        <ComboboxEmpty>No se encontraron estudiantes.</ComboboxEmpty>

        <ComboboxList>
          {students.map((student) => (
            <ComboboxItem key={student.id} value={student.name}>
              {student.name}
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
