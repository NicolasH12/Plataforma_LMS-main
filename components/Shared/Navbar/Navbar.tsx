import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { BellRing, Search } from 'lucide-react';
import { Show, UserButton, SignInButton, SignUpButton } from '@clerk/nextjs';

export function Navbar() {
  return (
    <div className="flex h-16 justify-between border-b bg-background border-border p-4">
      <SidebarTrigger />
      <div className="flex items-center gap-4">
        <Button variant="outline">
          <BellRing />
        </Button>

        <Show when="signed-in">
          <UserButton />
        </Show>

        <Show when="signed-out">
          <SignInButton />
          <SignUpButton />
        </Show>
      </div>
    </div>
  );
}
