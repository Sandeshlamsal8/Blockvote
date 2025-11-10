import React from 'react';
import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="py-12">
      <div className="bg-white shadow rounded-lg p-8">
        <h1 className="text-2xl font-bold mb-2">Welcome to BlockVote</h1>
        <p className="mb-4">A blockchain-based secure voting application.</p>
        <div className="space-x-3">
          <Link to="/login" className="px-4 py-2 bg-blue-600 text-white rounded">Login</Link>
          <Link to="/register" className="px-4 py-2 bg-gray-200 rounded">Register</Link>
        </div>
      </div>
    </div>
  );
}
