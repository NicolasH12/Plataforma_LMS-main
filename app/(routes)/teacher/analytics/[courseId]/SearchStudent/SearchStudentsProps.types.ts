export type Student = {
  id: string;
  name: string;
};

export type SearchStudentsProps = {
  students: Student[];
  value?: string;
  onSelect?: (studentId: string) => void;
};
