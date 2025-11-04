// lib/types.ts

// Defines who is sending a message
// We use 'bot' for automated messages
export type UserRole = 'customer' | 'agent' | 'bot';

// Represents a single chat message
export type Message = {
  id: string;       // A unique ID for each message (e.g., from 'uuid')
  text: string;     // The content of the message
  sender: UserRole; // Who sent it ('customer', 'agent', or 'bot')
  timestamp: number;  // When it was sent (we'll use Date.now())
};

// Represents the status of a support ticket
export type TicketStatus = 'new' | 'open' | 'pending' | 'resolved';

// This is the BIG one: A SupportTicket holds an entire conversation
export type SupportTicket = {
  id: string;             // A unique ID for this whole conversation
  customerId: string;     // The customer's phone number
  customerName: string;   // The customer's name
  status: TicketStatus;   // The current status ('new', 'open', etc.)
  
  // These are for the agent dashboard
  priority: 'low' | 'medium' | 'high';
  category: 'Loan Application' | 'Documentation' | 'Status Check' | 'General';
  
  createdAt: number;      // When the ticket was first created
  updatedAt: number;      // The time of the last message
  
  messages: Message[];    // An array holding all messages for this conversation
};

// Represents the logged-in agent's state
export type AuthState = {
  isAuthenticated: boolean; // Is anyone logged in?
  username: string | null;  // e.g., 'amit.kumar' or null
  role: 'agent' | null;     // We only care about agents logging in
};

// This is the shape of our *entire* application's "brain"
// It holds the login state and a list of all tickets
export type AppState = {
  auth: AuthState;
  tickets: SupportTicket[];
};
// lib/types.ts (ADD THIS TO THE BOTTOM)

// Defines all possible actions our reducer can handle
// lib/types.ts (at the bottom)

export type Action =
  | { type: 'LOGIN'; payload: { username: string } }
  | { type: 'LOGOUT' }
  | { type: 'ADD_MESSAGE'; payload: { ticketId: string; message: Message } }
  | { type: 'CREATE_TICKET'; payload: { ticket: SupportTicket } }
  | { type: 'CHANGE_TICKET_STATUS'; payload: { ticketId: string; status: TicketStatus } }
  | { type: 'LOAD_STATE'; payload: AppState }
  | { type: 'SYNC_TICKETS'; payload: { tickets: SupportTicket[] } }; // <-- ADD THIS LINE