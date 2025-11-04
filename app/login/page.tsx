// app/login/page.tsx
'use client'; // <-- IMPORTANT! Forms are interactive, so it must be a Client Component

import React from 'react';
import { useForm } from 'react-hook-form'; // The main hook for managing form state
import { zodResolver } from '@hookform/resolvers/zod'; // The helper to connect Zod
import * as z from 'zod'; // The validation library
import { useGlobalState } from '@/context/GlobalStateProvider'; // Your global "brain"
import { useRouter } from 'next/navigation'; // Next.js 14 router
import { LogIn } from 'lucide-react'; // Icon

// --- 1. Define Validation Schema ---
// This is the "rulebook" for our form using Zod
const loginSchema = z.object({
  // 'username' must be a string and at least 1 character long
  username: z.string().min(1, 'Username is required'),
  // You could add a password field here just as easily
  // password: z.string().min(6, 'Password must be at least 6 characters'),
});

// This TypeScript type is automatically created *from* the schema
type LoginFormValues = z.infer<typeof loginSchema>;

// --- 2. Mock Agent Credentials ---
// As required by the assessment [cite: 95]
const MOCK_AGENTS = ['amit.kumar', 'sneha.singh']; // [cite: 96, 97]

export default function LoginPage() {
  // --- 3. Setup Hooks ---
  const { dispatch } = useGlobalState(); // Get the 'dispatch' function from our "brain"
  const router = useRouter(); // Get the router to redirect the user

  const {
    register, // A function to "register" your inputs to the form
    handleSubmit, // A function to wrap your submit handler
    formState: { errors }, // An object containing any validation errors
  } = useForm<LoginFormValues>({
    // Tell React Hook Form to use Zod for validation
    resolver: zodResolver(loginSchema),
  });

  // --- 4. Submit Handler ---
  // This function is called ONLY if the form passes validation
  const onSubmit = (data: LoginFormValues) => {
    // Check if the submitted username is in our mock list
    if (MOCK_AGENTS.includes(data.username)) {
      // If yes, dispatch the 'LOGIN' action to our "brain"
      dispatch({
        type: 'LOGIN',
        payload: { username: data.username },
      });
      
      // Redirect the user to the protected dashboard
      router.push('/support-dashboard');
    } else {
      // If not, show an error
      alert('Invalid agent username. Try "amit.kumar" or "sneha.singh".');
    }
  };

  // --- 5. JSX (The Visual Form) ---
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      
      {/* handleSubmit wraps onSubmit. It prevents submission if validation fails */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="p-8 bg-white rounded-lg shadow-md w-full max-w-sm"
      >
        <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">
          Agent Portal Login
        </h2>
        
        <div className="mb-4">
          <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
            Username
          </label>
          {/* We "register" this input to the form state under the name "username".
            React Hook Form now controls this input completely.
          */}
          <input
            id="username"
            {...register('username')}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., amit.kumar"
          />
          {/* If the 'errors' object has a 'username' property,
            display the error message we defined in our Zod schema.
          */}
          {errors.username && (
            <p className="text-xs text-red-600 mt-1">{errors.username.message}</p>
          )}
        </div>
        
        <button
          type="submit"
          className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <LogIn className="w-5 h-5" />
          Login
        </button>
      </form>
    </div>
  );
}