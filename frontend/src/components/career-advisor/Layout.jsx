import React from 'react';
import { Settings, LogOut, Home, User, FileText, UserRoundPen, FileEdit } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
} from "@/components/ui/sidebar";

/** 
 * Sidebar layout component
 */
export default function Layout({ children, activeSection, setActiveSection }) {

  const { logout } = useAuth();
  const isMobile = useIsMobile();

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <SidebarProvider defaultOpen={true}>
        <div className="flex h-full w-full">
          <Sidebar className="min-h-screen bg-martius relative" variant="default" collapsible="none">
            <SidebarHeader className="p-4 border-b flex justify-center md:justify-start">
              <h1 className="text-sm font-medium hidden md:block ">Martius</h1>
            </SidebarHeader>
            
            <SidebarContent className="relative">
              {/* Decorative circles inside sidebar */}
              <div className="absolute left-2 top-10 h-24 w-24 rounded-full bg-[#FFF9E6] opacity-30 pointer-events-none"></div>
              <div className="absolute right-4 bottom-20 h-16 w-16 rounded-full bg-[#FFF9E6] opacity-25 pointer-events-none"></div>
              
              <SidebarMenu className="relative z-10">
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    onClick={() => setActiveSection('dashboard')}
                    isActive={activeSection === 'dashboard'}
                    className="flex items-center w-full rounded text-xs"
                  >
                    <Home size={16} className="mr-2" />
                    <span>Dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton 
                    onClick={() => setActiveSection('profile')}
                    isActive={activeSection === 'profile'}
                    className="flex items-center w-full rounded text-xs"
                  >
                    <UserRoundPen  size={16} className="mr-2" />
                    <span>Profile</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    onClick={() => setActiveSection('checkin')}
                    isActive={activeSection === 'checkin'}
                    className="flex items-center w-full rounded text-xs"
                  >
                    <User size={16} className="mr-2" />
                    <span>Check-in</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    onClick={() => setActiveSection('drafts')}
                    isActive={activeSection === 'drafts'}
                    className="flex items-center w-full rounded text-xs"
                  >
                    <FileEdit size={16} className="mr-2" />
                    <span>Drafts</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    onClick={() => setActiveSection('reports')}
                    isActive={activeSection === 'reports'}
                    className="flex items-center w-full rounded text-xs"
                  >
                    <FileText size={16} className="mr-2" />
                    <span>Growth Plans</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarContent>
            
            <SidebarFooter className="mt-auto p-0 border-t relative bg-martius hover:bg-martius-200">
              {/* Another decorative circle near footer */}
              <div className="absolute right-4 -top-12 h-14 w-14 rounded-full bg-[#FFF9E6] opacity-30 pointer-events-none"></div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center w-full p-3 rounded text-xs text-gray-700 relative z-10">
                    <Settings size={16} className="mr-2" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  side="top" 
                  align="start" 
                  className="mb-1"
                >
                  <DropdownMenuLabel>Setting</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="cursor-pointer">
                    <LogOut size={16} className="mr-2" /> 
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarFooter>
          </Sidebar>
          
          {/* Main Content */}
          <main className="flex-1 overflow-auto relative bg-[#FFF9E6]/10 flex justify-start">
            {/* Content container with max width */}
            <div className="w-full px-6 py-4 relative">
              {/* Background decorative elements */}
              <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-[#FFF9E6] opacity-50 pointer-events-none"></div>
              <div className="absolute -right-20 bottom-40 h-80 w-80 rounded-full bg-[#FFF9E6] opacity-30 pointer-events-none"></div>
              <div className="absolute left-1/3 top-3/4 h-40 w-40 rounded-full bg-[#FFF9E6] opacity-25 pointer-events-none"></div>
              <div className="absolute right-1/4 top-1/4 h-20 w-20 rounded-full bg-[#FFF9E6] opacity-40 pointer-events-none"></div>
              
              {/* Additional circular elements */}
              <div className="absolute right-10 top-32 h-24 w-24 rounded-full bg-[#FFF9E6] opacity-20 pointer-events-none"></div>
              <div className="absolute left-20 top-1/3 h-16 w-16 rounded-full bg-[#FFF9E6] opacity-15 pointer-events-none"></div>
              <div className="absolute right-1/3 bottom-20 h-36 w-36 rounded-full bg-[#FFF9E6] opacity-25 pointer-events-none"></div>
              
              {/* Concentric circles as decorative element */}
              <div className="absolute left-2/3 top-1/2 opacity-20 pointer-events-none">
                <div className="h-36 w-36 rounded-full border-2 border-[#FFF9E6] absolute"></div>
                <div className="h-24 w-24 rounded-full border-2 border-[#FFF9E6] absolute m-6"></div>
                <div className="h-12 w-12 rounded-full border-2 border-[#FFF9E6] absolute m-12"></div>
              </div>
              
              {/* Actual content */}
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
};
