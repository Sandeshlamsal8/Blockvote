import React from 'react';
import { Link } from 'react-router-dom';
export default function NotFound(){ return (
  <div className="text-center py-20">
    <h2 className="text-2xl font-bold mb-4">Page not found</h2>
    <Link to="/" className="text-blue-600">Go home</Link>
  </div>
); }
