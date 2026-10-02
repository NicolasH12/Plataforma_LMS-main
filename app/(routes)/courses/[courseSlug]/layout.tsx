import { AnalyticsProvider } from '@/components/AnalyticsProvider';

export default async function CourseSlugLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ courseSlug: string }>;
}>) {
  const { courseSlug } = await params;

  return (
    <AnalyticsProvider courseSlug={courseSlug}>{children}</AnalyticsProvider>
  );
}
