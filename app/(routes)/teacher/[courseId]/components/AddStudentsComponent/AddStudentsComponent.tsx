'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Trash2, Plus } from 'lucide-react';

interface StudentEnrollment {
  id: string;
  userId: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl: string | null;
  };
  status: string;
  enrolledAt: string;
}

interface Student {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}

interface AddStudentsComponentProps {
  courseId: string;
}

export function AddStudentsComponent({ courseId }: AddStudentsComponentProps) {
  const [enrolledStudents, setEnrolledStudents] = useState<StudentEnrollment[]>(
    [],
  );
  const [availableStudents, setAvailableStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Cargar estudiantes inscritos y disponibles
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axios.get(`/api/course/${courseId}/students`);
        setEnrolledStudents(response.data.enrolled || []);
        setAvailableStudents(response.data.available || []);
      } catch (error) {
        console.error('Error fetching students:', error);
        toast.error('Error al cargar los estudiantes');
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [courseId]);

  const handleAddStudent = async () => {
    if (!selectedStudentId) {
      toast.error('Selecciona un estudiante');
      return;
    }

    setAdding(true);
    try {
      await axios.post(`/api/course/${courseId}/students/enroll`, {
        studentId: selectedStudentId,
      });

      // Recargar estudiantes
      const response = await axios.get(`/api/course/${courseId}/students`);
      setEnrolledStudents(response.data.enrolled || []);
      setAvailableStudents(response.data.available || []);
      setSelectedStudentId('');

      toast.success('Estudiante agregado al curso');
    } catch (error) {
      console.error('Error adding student:', error);
      toast.error('Error al agregar estudiante');
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveStudent = async (enrollmentId: string) => {
    try {
      await axios.delete(`/api/course/${courseId}/students/${enrollmentId}`);

      // Recargar estudiantes
      const response = await axios.get(`/api/course/${courseId}/students`);
      setEnrolledStudents(response.data.enrolled || []);
      setAvailableStudents(response.data.available || []);

      toast.success('Estudiante removido del curso');
    } catch (error) {
      console.error('Error removing student:', error);
      toast.error('Error al remover estudiante');
    }
  };

  if (loading) {
    return <p className="text-gray-500">Cargando estudiantes...</p>;
  }

  return (
    <div className="space-y-6">
      {/* Agregar estudiante */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4">Agregar Estudiante</h3>
        <div className="flex gap-2">
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">Selecciona un estudiante...</option>
            {availableStudents.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name} ({student.email})
              </option>
            ))}
          </select>
          <Button
            onClick={handleAddStudent}
            disabled={adding || !selectedStudentId}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Agregar
          </Button>
        </div>
        {availableStudents.length === 0 && (
          <p className="text-sm text-gray-500 mt-2">
            No hay estudiantes disponibles
          </p>
        )}
      </div>

      {/* Estudiantes inscritos */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4">
          Estudiantes Inscritos ({enrolledStudents.length})
        </h3>
        {enrolledStudents.length === 0 ? (
          <p className="text-gray-500">
            No hay estudiantes inscritos en este curso
          </p>
        ) : (
          <div className="space-y-2">
            {enrolledStudents.map((enrollment) => (
              <div
                key={enrollment.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
              >
                <div>
                  <p className="font-medium">{enrollment.user.name}</p>
                  <p className="text-sm text-gray-500">
                    {enrollment.user.email}
                  </p>
                  <p className="text-xs text-gray-400">
                    Inscrito:{' '}
                    {new Date(enrollment.enrolledAt).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleRemoveStudent(enrollment.id)}
                  className="gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
