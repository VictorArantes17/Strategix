
import React, { useState } from 'react';
import { BacklogItem } from '../types';

interface BacklogTableProps {
  items: BacklogItem[];
  onSelectItem: (item: BacklogItem) => void;
}

const BacklogTable: React.FC<BacklogTableProps> = ({ items, onSelectItem }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const calculateRice = (item: BacklogItem) => {
    return Math.floor((item.reach * item.impact * item.confidence / (item.effort || 1)));
  };

  return (
    <div className="w-full text-slate-900">
      <div className="grid grid-cols-12 gap-6 px-10 py-6 bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
        <div className="col-span-1">RANK</div>
        <div className="col-span-6">Strategic Feature Intelligence</div>
        <div className="col-span-3 text-center">RICE Value</div>
        <div className="col-span-2 text-right">Effort</div>
      </div>
      <div className="divide-y divide-slate-50">
        {items.sort((a, b) => calculateRice(b) - calculateRice(a)).map((item, idx) => (
          <div key={item.id} className="group">
            <div 
              onClick={() => {
                onSelectItem(item);
                setExpandedId(expandedId === item.id ? null : item.id);
              }}
              className="grid grid-cols-12 gap-6 px-10 py-8 hover:bg-white cursor-pointer transition-all items-center border-l-4 border-transparent hover:border-indigo-600"
            >
              <div className="col-span-1 text-[11px] font-black text-slate-300">
                #{idx + 1}
              </div>
              <div className="col-span-6 space-y-2">
                <div className="flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${item.priority === 'Critical' ? 'bg-red-500' : 'bg-slate-300'}`}></span>
                  <p className="text-lg font-black tracking-tight leading-none group-hover:text-indigo-600 transition-colors">{item.title}</p>
                </div>
                <p className="text-[11px] text-slate-400 font-medium line-clamp-1 italic">"{item.reasoning}"</p>
              </div>
              <div className="col-span-3 text-center">
                <div className="inline-flex items-center px-4 py-2 bg-slate-900 text-white rounded-xl shadow-lg group-hover:bg-indigo-600 transition-colors">
                  <span className="text-[12px] font-black">{calculateRice(item)}</span>
                  <span className="text-[8px] uppercase ml-2 opacity-50 font-bold">PTS</span>
                </div>
              </div>
              <div className="col-span-2 text-right">
                <div className="space-y-1">
                  <span className="text-[12px] font-black text-slate-900">{item.effort}</span>
                  <p className="text-[9px] text-slate-400 uppercase font-black">Days</p>
                </div>
              </div>
            </div>
            
            {expandedId === item.id && item.functionalBrief && (
              <div className="px-10 pb-8 animate-in slide-in-from-top-4 duration-300">
                <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 space-y-4">
                  <h6 className="text-[10px] font-black uppercase text-indigo-600 tracking-widest">Intelligence Deep-Dive</h6>
                  <p className="text-[13px] font-medium leading-relaxed text-slate-600 whitespace-pre-wrap">{item.functionalBrief}</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BacklogTable;
