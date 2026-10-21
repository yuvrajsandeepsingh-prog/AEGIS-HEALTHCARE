import React from 'react';
import {
  X,
  Bell,
  Check,
  Clock,
  AlertTriangle,
  Pill,
  CheckCircle2,
  AlertOctagon,
  FileText
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { AppNotification } from '../../types';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction?: (notification: AppNotification) => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  onSelectAction
}) => {
  if (!isOpen) return null;

  const currentUser = healthStore.getCurrentUser();
  const notifications = healthStore.getNotifications(currentUser.role);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'medication_due':
        return <Pill className="w-4 h-4 text-teal-600" />;
      case 'low_stock':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'care_confirmation_required':
        return <Clock className="w-4 h-4 text-indigo-600" />;
      case 'dispute_alert':
        return <AlertOctagon className="w-4 h-4 text-red-600" />;
      case 'lab_ready':
        return <FileText className="w-4 h-4 text-emerald-600" />;
      case 'emergency_sos':
        return <AlertOctagon className="w-4 h-4 text-rose-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-600" />;
    }
  };

  const formatTimestamp = (ts: string) => {
    try {
      const date = new Date(ts);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return ts;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 text-sm">Notifications</h3>
                <p className="text-xs text-slate-500">
                  {unreadCount} unread for {currentUser.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={() => healthStore.markAllNotificationsRead()}
                  className="text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline px-2 py-1"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
            {notifications.length === 0 ? (
              <div className="text-center py-12 px-4">
                <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-medium text-slate-600">No active notifications</p>
                <p className="text-[11px] text-slate-400">All alerts and medication reminders are cleared</p>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    healthStore.markNotificationRead(item.id);
                    if (onSelectAction) onSelectAction(item);
                  }}
                  className={`p-3 rounded-xl transition-all cursor-pointer ${
                    !item.isRead ? 'bg-teal-50/40 border border-teal-100/80 shadow-2xs' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold text-xs text-slate-900 truncate">{item.title}</span>
                        <span className="text-[10px] text-slate-400 shrink-0">{formatTimestamp(item.timestamp)}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">{item.message}</p>
                      
                      {item.type === 'care_confirmation_required' && (
                        <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                          <Clock className="w-3 h-3" />
                          <span>4-Hour Window Active · Click to Confirm</span>
                        </div>
                      )}

                      {item.type === 'low_stock' && (
                        <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Update Stock / Request Refill</span>
                        </div>
                      )}
                    </div>
                    {!item.isRead && (
                      <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0 mt-2" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer note */}
          <div className="p-3 border-t border-slate-100 bg-slate-50 text-center">
            <p className="text-[11px] text-slate-400">
              Demo Notification Bus · Responds dynamically to simulated clock & care updates
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
