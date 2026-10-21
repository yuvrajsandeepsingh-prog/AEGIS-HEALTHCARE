import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldAlert,
  Search,
  Filter,
  Trash2,
  Check
} from 'lucide-react';
import { AppNotification } from '../../types';
import { healthStore } from '../../services/healthStore';

interface NotificationsCenterViewProps {
  notifications: AppNotification[];
  onShowToast: (msg: string) => void;
}

export const NotificationsCenterView: React.FC<NotificationsCenterViewProps> = ({
  notifications,
  onShowToast
}) => {
  const [filterType, setFilterType] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filtered = notifications.filter((n) => {
    const q = search.toLowerCase().trim();
    const matchesSearch = !q || n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q);
    const matchesFilter = filterType === 'all' || n.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = () => {
    healthStore.markAllNotificationsRead();
    onShowToast('All notifications marked as read.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-indigo-600" />
              Administrative Notifications & Clinical Alert Center
            </h3>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time feed of emergency SOS events, discharge summaries, credential verification alerts & system audit notifications
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors self-start md:self-auto"
          >
            <Check className="w-4 h-4 text-slate-600" />
            Mark All as Read
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search notifications..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs">
          {[
            { id: 'all', label: 'All Alerts' },
            { id: 'emergency_sos', label: 'Emergency SOS' },
            { id: 'discharge_alert', label: 'Discharges' },
            { id: 'credentialing', label: 'Credentials' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilterType(item.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filterType === item.id
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
        {filtered.map((notif) => {
          const isEmergency = notif.type === 'emergency_sos';

          return (
            <div
              key={notif.id}
              className={`p-4 transition-colors flex items-start gap-4 ${
                !notif.isRead ? 'bg-indigo-50/30' : 'hover:bg-slate-50'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  isEmergency
                    ? 'bg-rose-100 text-rose-600'
                    : notif.type === 'discharge_alert'
                    ? 'bg-teal-100 text-teal-700'
                    : 'bg-indigo-100 text-indigo-700'
                }`}
              >
                {isEmergency ? <ShieldAlert className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-xs text-slate-900 flex items-center gap-2">
                    {notif.title}
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600" />
                    )}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0">
                    {notif.timestamp.split('T')[0]} {notif.timestamp.split('T')[1]?.substring(0, 5)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{notif.message}</p>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="p-12 text-center text-xs text-slate-400">
            <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-600">No notifications found</p>
            <p className="text-[11px] mt-1">Alerts for emergency SOS events, credential sign-offs and discharges will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};
