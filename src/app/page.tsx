"use client";

import { useEffect, useState } from "react";
import { User, Shield, Zap, Activity } from "lucide-react";

export default function Dashboard() {
  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/employees")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setEmployees(data);
      });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
      <header className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-2">AI Employee Orchestrator</h1>
        <p className="text-slate-400 text-lg">Manage your autonomous business workforce.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.length === 0 ? (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-800 rounded-xl">
             <p className="text-slate-500">No employees defined yet. Create your first agent to get started.</p>
             <button className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors">
               + Create Employee
             </button>
          </div>
        ) : (
          employees.map((emp) => (
            <div key={emp.id} className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-blue-500/50 transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-blue-500/10 rounded-lg">
                  <User className="text-blue-500 w-6 h-6" />
                </div>
                <div className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded text-xs font-mono">
                  <Shield className="w-3 h-3 text-emerald-500" />
                  L{emp.autonomyLevel}
                </div>
              </div>

              <h3 className="text-xl font-semibold mb-1 group-hover:text-blue-400">{emp.name}</h3>
              <p className="text-slate-400 text-sm mb-4 italic">{emp.role}</p>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span>{emp.runtimeConfig?.preferredTier === 1 ? "Subscription First" : "API Primary"}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Activity className="w-4 h-4 text-slate-500" />
                  <span>No active tasks</span>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-md text-sm font-medium transition-colors">
                  Configure
                </button>
                <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-md text-sm font-medium transition-colors">
                  Chat
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
