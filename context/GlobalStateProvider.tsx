// context/GlobalStateProvider.tsx
'use client'; // This component MUST be a Client Component
import React, { createContext, useContext, useReducer, useEffect, useState } from 'react';
//import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { appReducer, initialState } from './appReducer';
import { AppState, Action } from '@/lib/types';

// The key we'll use to save our data in the browser's localStorage
const LOCAL_STORAGE_KEY = 'krux_finance_state';

// 1. Create the Context
// This creates a "box" to hold our state and dispatcher
const GlobalStateContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
  isLoading: boolean; // <-- ADD THIS
} | undefined>(undefined);

// 2. Create the Provider Component
// This is the component that will wrap our entire app
export function GlobalStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [isLoading, setIsLoading] = useState(true); // <-- ADD THIS, default to true

  // On first load, try to load data from localStorage
  useEffect(() => {
    try {
      const storedState = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (storedState) {
        dispatch({ type: 'LOAD_STATE', payload: JSON.parse(storedState) });
      }
    } catch (error) {
      console.error("Failed to load state from localStorage", error);
    } finally {
      setIsLoading(false); // <-- ADD THIS (in a 'finally' block)
    }
  }, []); 

  // ... (rest of the file)

  // Whenever the 'state' changes, save it to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Failed to save state to localStorage", error);
    }
  }, [state]); // This effect runs every time the 'state' object is updated

  // --- REAL-TIME TAB SYNC LOGIC ---

  // This bonus effect listens for changes in OTHER tabs
  // context/GlobalStateProvider.tsx

  // --- REAL-TIME TAB SYNC LOGIC ---
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === LOCAL_STORAGE_KEY && e.newValue) {
        
        // --- START: REPLACE THIS LOGIC ---
        
        // 1. Parse the *entire* new state from the other tab
        const newState: AppState = JSON.parse(e.newValue);

        // 2. Instead of loading the whole state, dispatch our new, safe action
        //    This sends *only* the new ticket list to our reducer.
        dispatch({
          type: 'SYNC_TICKETS',
          payload: { tickets: newState.tickets },
        });

        // --- END: REPLACEMENT ---
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []); // This also runs only once
  // Provide the state and the dispatch function to all children
  // ... (inside the 'return' statement)
  return (
    <GlobalStateContext.Provider value={{ state, dispatch, isLoading }}> {/* <-- ADD isLoading HERE */}
      {children}
    </GlobalStateContext.Provider>
  );
}

// 3. Create a Custom Hook
// This is a shortcut so our components can easily get the state
export function useGlobalState() {
  const context = useContext(GlobalStateContext);
  if (context === undefined) {
    throw new Error('useGlobalState must be used within a GlobalStateProvider');
  }
  return context;
}