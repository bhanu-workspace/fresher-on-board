import { useState } from "react";
import type { User, UserStats } from "@shared/types";

interface TopNavProps {
  user: User;
  stats: UserStats;
}

export default function TopNav({ user, stats }: TopNavProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  return (
    <nav className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-graduation-cap text-white text-lg"></i>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Onboarding Hub</h1>
            <p className="text-sm text-slate-500">30-Day Training Program</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="relative">
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"></i>
            <input 
              type="text" 
              placeholder="Search resources..." 
              className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent w-64"
              value={searchQuery}
              onChange={handleSearch}
              data-testid="nav-search"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="text-sm font-medium text-slate-700">{stats.progressPercentage}%</div>
            <div className="w-16 h-2 bg-slate-200 rounded-full">
              <div 
                className="h-2 bg-primary rounded-full transition-all duration-500" 
                style={{ width: `${stats.progressPercentage}%` }}
              ></div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-700">{user.name}</p>
              <p className="text-xs text-slate-500">Day {user.currentDay} of 30</p>
            </div>
            <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-slate-600">
                {user.name.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
            <button className="relative p-2" data-testid="notifications-button">
              <i className="fas fa-bell text-slate-400 hover:text-slate-600"></i>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
