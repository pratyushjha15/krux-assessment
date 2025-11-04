// app/customer-chat/page.tsx
'use client'; // <-- IMPORTANT! This must be a Client Component

// Import React hooks for managing state and side effects
import React, { useState, useEffect, useRef } from 'react';

// Import your global "brain"
import { useGlobalState } from '@/context/GlobalStateProvider';

// Import your data types
import { SupportTicket, Message } from '@/lib/types';

// Import the 'uuid' library to create unique IDs
import { v4 as uuidv4 } from 'uuid';

// Import icons from the library you installed
import { Send, User } from 'lucide-react';

// --- Mock Customer Data (as required by the assessment) ---
// We'll hard-code a customer for this demo.
// The assessment lists Rahul Sharma [cite: 94]
const MOCK_CUSTOMER = {
  id: '+919876543210',
  name: 'Rahul Sharma',
};

// This is the main component for the customer chat page
export default function CustomerChatPage() {
  // --- 1. HOOKS & STATE ---
  
  // Get the global 'state' and the 'dispatch' function from your "brain"
  const { state, dispatch } = useGlobalState();
  
  // Create a local state to hold what the user is currently typing
  const [currentMessage, setCurrentMessage] = useState('');
  
  // Create a ref to the end of the message list for auto-scrolling
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- 2. FIND OR CREATE TICKET ---
  
  // Find this customer's ticket from the global state
  const activeTicket = state.tickets.find(
    (t) => t.customerId === MOCK_CUSTOMER.id
  );

  // This 'useEffect' runs to find or create a ticket
useEffect(() => {
  // Find the ticket *inside* the effect to get the most current state
  const ticketExists = state.tickets.find(
    (t) => t.customerId === MOCK_CUSTOMER.id
  );

  // If we DON'T find a ticket...
  if (!ticketExists) {
    // ...create a new one.
    const newTicket: SupportTicket = {
      id: uuidv4(), // A new unique ID for the ticket
      customerId: MOCK_CUSTOMER.id,
      customerName: MOCK_CUSTOMER.name,
      status: 'new',
      priority: 'low',
      category: 'General',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [
        // Create the first "welcome" message from the bot
        {
          id: uuidv4(),
          text: 'Hello! How can I help you with your loan today?',
          sender: 'bot',
          timestamp: Date.now(),
        },
      ],
    };

    // Use 'dispatch' to tell the "brain" to 'CREATE_TICKET'
    dispatch({ type: 'CREATE_TICKET', payload: { ticket: newTicket } });
  }
// This effect now correctly re-runs if the tickets list changes
}, [state.tickets, dispatch]);
  // --- 3. AUTO-SCROLL LOGIC ---
  
  // This 'useEffect' runs every time the messages change
  useEffect(() => {
    // Scroll the 'messagesEndRef' div into view smoothly
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeTicket?.messages]); // Depends on the messages array

  // --- 4. SEND MESSAGE LOGIC ---
  
  // This function runs when the user clicks the "Send" button
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault(); // Stop the form from refreshing the page
    
    // Don't send if the message is empty or there's no ticket
    if (currentMessage.trim() === '' || !activeTicket) return;

    // Create a new message object for the customer
    const newMessage: Message = {
      id: uuidv4(),
      text: currentMessage,
      sender: 'customer',
      timestamp: Date.now(),
    };

    // Use 'dispatch' to tell the "brain" to 'ADD_MESSAGE'
    dispatch({ type: 'ADD_MESSAGE', payload: { ticketId: activeTicket.id, message: newMessage } });
    
    // Clear the input box
    setCurrentMessage('');
  };

  // --- 5. BOT RESPONSE LOGIC ---
  
  // This 'useEffect' runs when the messages change, checking for bot replies
  useEffect(() => {
    if (!activeTicket) return; // Do nothing if no ticket

    // Get the very last message in the array
    const lastMessage = activeTicket.messages[activeTicket.messages.length - 1];
    
    // Check if the last message exists AND was sent by the 'customer'
    if (lastMessage && lastMessage.sender === 'customer') {
      
      // If so, trigger the bot's reply
      handleBotResponse(lastMessage.text);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTicket?.messages, dispatch]); // Depends on the messages array

  // app/customer-chat/page.tsx

  // This function contains the bot's "brain"
  const handleBotResponse = (customerMessage: string) => {
    const text = customerMessage.toLowerCase();
    let botReply = "I'm not sure how to help with that. Would you like to speak to a human agent?";
    
    // This is the important variable
    let newStatus: 'open' | null = null; 
    
    // Scenario 1: Loan Application Help
    if (text.includes('loan') || text.includes('apply')) {
      botReply = "We offer Business, Personal, and MSME loans. What type are you interested in?";
    } 
    // Scenario 2: Document Requirements
    else if (text.includes('document')) {
      botReply = "For a personal loan, we typically require ID proof (Aadhaar, PAN), address proof, and recent bank statements.";
    } 
    // Scenario 3: Application Status
    else if (text.includes('status')) {
      botReply = "I can check your application status. Please provide your 8-digit application ID.";
    } 
    // Scenario 4: Escalation to Human
    else if (text.includes('agent') || text.includes('human')) {
      botReply = "Understood. I'm creating a support ticket to connect you with a live agent. They will be with you shortly.";
      
      // Set the new status
      newStatus = 'open'; 
    }

    // Simulate bot typing delay (1.5 seconds)
    setTimeout(() => {
      const botMessage: Message = {
        id: uuidv4(),
        text: botReply,
        sender: 'bot',
        timestamp: Date.now(),
      };
      
      // 'dispatch' the bot's reply message
      dispatch({ type: 'ADD_MESSAGE', payload: { ticketId: activeTicket!.id, message: botMessage } });

      // === THIS IS THE FIX ===
      // Check the 'newStatus' variable *inside* the timeout
      // and dispatch the change
      if (newStatus) {
        dispatch({ type: 'CHANGE_TICKET_STATUS', payload: { ticketId: activeTicket!.id, status: newStatus } });
      }
      // === END OF FIX ===
      
    }, 1500);
  };
  
  // Get the messages for rendering. If ticket doesn't exist yet, show empty array.
  const messagesToShow = activeTicket ? activeTicket.messages : [];

  // --- 6. JSX (THE VISUAL PART) ---
  
  return (
    <div className="flex flex-col h-screen max-w-lg mx-auto bg-white shadow-lg">
      
      {/* --- Header --- */}
      <header className="flex items-center p-4 bg-gray-800 text-white shadow-md">
        <User className="w-10 h-10 p-2 bg-blue-500 rounded-full" />
        <div className="ml-4">
          <h2 className="font-semibold">{MOCK_CUSTOMER.name}</h2>
          <p className="text-xs text-gray-300">Online</p>
        </div>
      </header>

      {/* --- Message Area --- */}
      {/* This is the main chat body, styled to look like WhatsApp  */}
      <main className="flex-1 overflow-y-auto p-4 bg-gray-100 space-y-4">
        
        {/* We map over the 'messagesToShow' array */}
        {messagesToShow.map((msg) => (
          <div
            key={msg.id}
            // Use flexbox to align customer messages right, bot/agent messages left
            className={`flex ${
              msg.sender === 'customer' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`p-3 rounded-lg max-w-xs shadow ${
                // Different colors for customer vs. others
                msg.sender === 'customer'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-800'
              }`}
            >
              <p>{msg.text}</p>
              {/* Show the message timestamp [cite: 29] */}
              <p className="text-xs text-right opacity-70 mt-1">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        
        {/* This is the invisible div that we scroll to */}
        <div ref={messagesEndRef} />
      </main>

      {/* --- Input Footer --- */}
      <footer className="p-4 bg-white border-t">
        {/* This form calls 'handleSendMessage' when submitted */}
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
          <input
            type="text"
            value={currentMessage}
            onChange={(e) => setCurrentMessage(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </footer>
    </div>
  );
}