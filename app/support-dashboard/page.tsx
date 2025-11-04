// app/support-dashboard/page.tsx
'use client'; // <-- IMPORTANT! This is a highly interactive page

import React, { useState, useEffect, useRef } from 'react';
import { useGlobalState } from '@/context/GlobalStateProvider';
import { SupportTicket, Message } from '@/lib/types';
import { Send, User, CheckCircle, Clock } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function SupportDashboardPage() {
  // --- 1. HOOKS & STATE ---
  const { state, dispatch } = useGlobalState();
  
  // Local state to keep track of which ticket is currently open
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  
  // Local state for what the agent is typing
  const [agentMessage, setAgentMessage] = useState('');
  
  // Ref for auto-scrolling the agent's chat window
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- 2. DATA DERIVATION ---
  
  // Find all tickets that are 'new' or 'open' for the queue 
  const openTickets = state.tickets
    .filter((t) => t.status === 'open' || t.status === 'new')
    .sort((a, b) => a.updatedAt - b.updatedAt); // Show oldest updated first

  // Find the currently selected ticket object
  const activeTicket = state.tickets.find((t) => t.id === selectedTicketId);

  // --- 3. EFFECTS ---
  
  // Auto-scroll the agent's chat window
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeTicket?.messages]);

  // --- 4. EVENT HANDLERS ---

  // Runs when the agent clicks a ticket in the queue
  const handleSelectTicket = (ticketId: string) => {
    setSelectedTicketId(ticketId);
  };

  // Runs when the agent sends a reply [cite: 47]
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (agentMessage.trim() === '' || !activeTicket) return;

    const newMessage: Message = {
      id: uuidv4(),
      text: agentMessage,
      sender: 'agent', // Set sender as 'agent'
      timestamp: Date.now(),
    };

    // Dispatch the 'ADD_MESSAGE' action to the global "brain"
    dispatch({ type: 'ADD_MESSAGE', payload: { ticketId: activeTicket.id, message: newMessage } });
    setAgentMessage('');
  };

  // Runs when the agent clicks "Resolve" [cite: 61]
  const handleResolveTicket = () => {
    if (!activeTicket) return;
    dispatch({
      type: 'CHANGE_TICKET_STATUS',
      payload: { ticketId: activeTicket.id, status: 'resolved' },
    });
    // Deselect the ticket since it's now closed
    setSelectedTicketId(null);
  };
  
  // --- 5. AGENT TOOLS DATA ---
  
  // Quick Reply Templates [cite: 59, 82]
  const quickReplies = [
    "Hello! This is agent Amit. How can I assist you today?",
    "Please provide your 8-digit application ID so I can check the status.",
    "Is there anything else I can help you with today?",
  ];

  // --- 6. JSX (THE VISUAL PART) ---
  
  return (
    // This main container uses flexbox to create the side-by-side layout
    // It's part of the layout you built in the *previous* step
    <div className="flex h-full w-full bg-gray-100">
      
      {/* ================================== */}
      {/* === LEFT PANEL: TICKET QUEUE ===   */}
      {/* ================================== */}
      <aside className="w-1/3 h-full bg-white border-r overflow-y-auto">
        <header className="p-4 border-b">
          <h2 className="text-xl font-bold">Ticket Queue ({openTickets.length})</h2>
        </header>
        <div className="flex flex-col">
          {openTickets.length > 0 ? (
            openTickets.map((ticket) => (
              <button
                key={ticket.id}
                onClick={() => handleSelectTicket(ticket.id)}
                className={`p-4 text-left border-b hover:bg-gray-50 ${
                  ticket.id === selectedTicketId ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                }`}
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold">{ticket.customerName}</h3>
                  <span className={`px-2 py-0.5 text-xs text-white rounded-full ${
                    ticket.priority === 'high' ? 'bg-red-500' : 'bg-yellow-500'
                  }`}>
                    {ticket.priority}
                  </span>
                </div>
                <p className="text-sm text-gray-600 truncate">
                  {ticket.messages[ticket.messages.length - 1]?.text}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Last Update: {new Date(ticket.updatedAt).toLocaleTimeString()}
                </p>
              </button>
            ))
          ) : (
            <p className="p-4 text-gray-500">No open tickets.</p>
          )}
        </div>
      </aside>

      {/* ================================== */}
      {/* === RIGHT PANEL: ACTIVE CONVO ===  */}
      {/* ================================== */}
      <main className="w-2/3 h-full flex flex-col">
        {/* Check if a ticket is selected */}
        {activeTicket ? (
          // If YES, show the full chat interface
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* --- Customer Info Panel --- [cite: 60] */}
            <header className="p-4 bg-white border-b shadow-sm">
              <h2 className="text-xl font-semibold">{activeTicket.customerName}</h2>
              <p className="text-sm text-gray-600">ID: {activeTicket.customerId}</p>
              <p className="text-sm text-gray-600">Category: {activeTicket.category}</p>
              <button
                onClick={handleResolveTicket}
                className="mt-2 flex items-center gap-1 px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
              >
                <CheckCircle className="w-4 h-4" />
                Mark as Resolved
              </button>
            </header>
            
            {/* --- Message Area --- */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {activeTicket.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    // Align agent messages right, others left
                    msg.sender === 'agent' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`p-3 rounded-lg max-w-md shadow ${
                      msg.sender === 'agent'
                        ? 'bg-blue-600 text-white' // Agent bubble
                        : msg.sender === 'customer'
                          ? 'bg-white text-gray-800' // Customer bubble
                          : 'bg-gray-200 text-gray-600 italic' // Bot bubble
                    }`}
                  >
                    {/* Show sender name if it's not the customer */}
                    {msg.sender !== 'customer' && (
                      <p className="text-xs font-bold opacity-70 mb-1">
                        {msg.sender === 'agent' ? state.auth.username : 'Bot'}
                      </p>
                    )}
                    <p>{msg.text}</p>
                    <p className="text-xs text-right opacity-70 mt-1">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* --- Agent Tools & Input Footer --- [cite: 56] */}
            <footer className="p-4 bg-white border-t">
              {/* Quick Replies */}
              <div className="flex flex-wrap gap-2 mb-3">
                {quickReplies.map((reply) => (
                  <button
                    key={reply}
                    onClick={() => setAgentMessage(reply)} // Click to fill input
                    className="px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded-full hover:bg-gray-300"
                  >
                    {reply}
                  </button>
                ))}
              </div>
              
              {/* Message Input Form */}
              <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={agentMessage}
                  onChange={(e) => setAgentMessage(e.target.value)}
                  placeholder="Type your reply as an agent..."
                  className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 focus:outline-none"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </footer>

          </div>
        ) : (
          // If NO ticket is selected, show a placeholder
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <p className="text-xl">Select a ticket from the queue to begin.</p>
          </div>
        )}
      </main>
    </div>
  );
}