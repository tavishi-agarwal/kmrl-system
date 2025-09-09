"use client";

import React, { useState, useEffect } from "react";

function HeaderClock() {
  const [dateTime, setDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = dateTime.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const formattedTime = dateTime.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  return (
    <>
      <div className="flex items-center text-sm text-gray-600">
        <span className="mr-1">📅</span>
        {formattedDate}
      </div>
      <div className="flex items-center text-sm text-gray-600">
        <span className="mr-1">🕒</span>
        {formattedTime}
      </div>
    </>
  );
}

export default HeaderClock;
