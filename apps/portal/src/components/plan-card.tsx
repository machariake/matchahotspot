import React from "react";

type Props = {
  name: string;
  price: string;
  speed: string;
  data: string;
  duration: string;
};

export function PlanCard({ name, price, speed, data, duration }: Props) {
  return (
    <article style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
      <h3>{name}</h3>
      <p><strong>{price}</strong></p>
      <p>Speed: {speed}</p>
      <p>Data: {data}</p>
      <p>Duration: {duration}</p>
      <button>Choose Plan</button>
    </article>
  );
}
