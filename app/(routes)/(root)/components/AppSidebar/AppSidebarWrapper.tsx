import { currentUser } from '@clerk/nextjs/server';
import { getOrCreateUser } from '@/lib/user';
import { AppSidebar } from './AppSidebar';

export async function AppSidebarWrapper() {
  let userRole: 'ADMIN' | 'PROFESOR' | 'ESTUDIANTE' = 'ESTUDIANTE';

  try {
    const clerkUser = await currentUser();
    
    if (clerkUser) {
      const dbUser = await getOrCreateUser();
      userRole = dbUser.role as 'ADMIN' | 'PROFESOR' | 'ESTUDIANTE';
    }
  } catch (error) {
    console.log('[APPSIDEBAR_WRAPPER]', error);
  }

  return <AppSidebar userRole={userRole} />;
}
