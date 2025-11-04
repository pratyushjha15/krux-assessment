// context/appReducer.ts
import { AppState, Action, Message, SupportTicket } from '@/lib/types';

// This is the default state of your app when a user first visits
export const initialState: AppState = {
  auth: { isAuthenticated: false, username: null, role: null },
  tickets: [], // Start with an empty list of tickets
};

// This is the "Rulebook" function
export function appReducer(state: AppState, action: Action): AppState {
  
  // The 'switch' statement checks what type of action was sent
  switch (action.type) {
    
    // RULE 1: How to log in
    case 'LOGIN':
      return {
        ...state, // Keep the old state (like tickets)
        auth: {  // But replace the 'auth' part
          isAuthenticated: true,
          username: action.payload.username,
          role: 'agent',
        },
      };

    // RULE 2: How to log out
    case 'LOGOUT':
      return {
        ...state, // Keep the old state
        auth: { isAuthenticated: false, username: null, role: null },
      };

    // RULE 3: How to create a new ticket
    case 'CREATE_TICKET':
      return {
        ...state, // Keep the old state
        // Add the new ticket (from the 'action.payload') to the 'tickets' array
        tickets: [...state.tickets, action.payload.ticket],
      };

    // RULE 4: How to add a new message to an existing ticket
    case 'ADD_MESSAGE': {
      const { ticketId, message } = action.payload;
      return {
        ...state,
        // We use .map() to create a new array
        tickets: state.tickets.map((ticket) =>
          // Find the ticket with the matching ID
          ticket.id === ticketId
            ? {
                ...ticket, // Keep all the old ticket info
                messages: [...ticket.messages, message], // Add the new message
                updatedAt: Date.now(), // Update the timestamp
                // If a 'new' ticket gets a message, change its status to 'open'
                status: ticket.status === 'new' ? 'open' : ticket.status,
              }
            : ticket // If the ID doesn't match, return the ticket unchanged
        ),
      };
    }

    // RULE 5: How to change a ticket's status (e.g., to 'resolved')
    case 'CHANGE_TICKET_STATUS': {
      const { ticketId, status } = action.payload;
      return {
        ...state,
        tickets: state.tickets.map((ticket) =>
          ticket.id === ticketId
            ? { ...ticket, status: status, updatedAt: Date.now() } // Find ticket, update status
            : ticket // Otherwise, return unchanged
        ),
      };
    }
    
    // context/appReducer.ts

    // ... (other cases like 'ADD_MESSAGE', 'CHANGE_TICKET_STATUS') ...
    
    // RULE 6: How to load the state from localStorage
    case 'LOAD_STATE':
      return action.payload; // Replace entire state

    // --- ADD THIS NEW RULE ---
    // RULE 7: How to sync *only* tickets from another tab
    case 'SYNC_TICKETS':
      return {
        ...state, // Keep the current state (like auth)
        tickets: action.payload.tickets, // But *only* replace the tickets
      };
    // --- END OF NEW RULE ---

    // If no rule matches, just return the state as it was
    default:
      return state;
  }
}