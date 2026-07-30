import { CourseContentProps } from './CourseContent.types';

export function CourseContent(props: CourseContentProps) {
  const { activities } = props;

  return (
    <div>
      <h2 className="text-3xl font-semibold mb-4 pb-4">Contenido del curso</h2>
      <div className="space-y-6">
        {activities.map((activity, index) => (
          <div
            key={activity.id}
            className="flex items-start space-x-4 border p-2 rounded-lg hover:bg-green-100 transition-all"
          >
            <div className="shrink-0 bg-green-900 text-white font-semibold rounded-full w-8 h-8 flex items-center justify-center">
              {index + 1}
            </div>

            <div className="flex-1">
              <h4 className="text-xl font-medium text-gray-800">
                {activity.title}
              </h4>
            </div>

            <div className="shrink-0 flex items-center justify-center">
              <span
                className={`px-2 py-1 text-xs rounded-full font-medium ${
                  activity.isPublished
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {activity.isPublished ? 'Publicado' : 'Sin publicar'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
