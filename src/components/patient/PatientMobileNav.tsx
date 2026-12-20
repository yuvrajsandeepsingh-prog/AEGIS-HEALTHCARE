import React from 'react';
import { Home, Pill, Calendar, MessageSquare, Menu } from 'lucide-react';
import { PatientTab } from '../layout/PatientSidebar';

interface PatientMobileNavProps {
  activeTab: PatientTab;
  onTabChange: (tab: PatientTab) => void;
  onOpenMore: () => void;
  pendingConfirmationsCount: number;
}

export const PatientMobileNav: React.FC<PatientMobileNavProps> = ({
  activeTab,
  onTabChange,
  onOpenMore,
  pendingConfirmationsCount
}) => {
  const items: Array<{
    id: PatientTab | 'more';
    label: string;
    icon: React.ElementType;
    isActive: boolean;
  }> = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      isActive: activeTab === 'home'
    },
    {
      id: 'medications',
      label: 'Meds',
      icon: Pill,
      isActive: activeTab === 'medications' || activeTab === 'care'
    },
    {
      id: 'appointments',
      label: 'Visits',
      icon: Calendar,
      isActive: activeTab === 'appointments'
    },
    {
      id: 'doctor_contact',
      label: 'Care Team',
      icon: MessageSquare,
      isActive: activeTab === 'doctor_contact'
    },
    {
      id: 'more',
      label: 'More',
      icon: Menu,
      isActive: false
    }
  ];

  return (
    <nav
      aria-label="Patient quick navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E2E8ED] px-1 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const handleClick = () => {
            if (item.id === 'more') {
              onOpenMore();
            } else {
              onTabChange(item.id);
            }
          };

          return (
            <button
              key={item.id}
              type="button"
              onClick={handleClick}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                item.isActive
                  ? 'text-[#287C73] font-semibold'
                  : 'text-[#626B73] hover:text-[#1D1D1F]'
              }`}
              aria-current={item.isActive ? 'page' : undefined}
            >
              <Icon className={`w-5 h-5 ${item.isActive ? 'text-[#287C73]' : 'text-[#626B73]'}`} />
              <span>{item.label}</span>
              {item.id === 'more' && pendingConfirmationsCount > 0 && (
                <span
                  aria-label={`${pendingConfirmationsCount} pending confirmations`}
                  className="absolute top-2 right-4 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white tabular-nums"
                >
                  {pendingConfirmationsCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
