import type { Metadata } from "next";
import NumberLab from "./NumberLab";

export const metadata: Metadata = {
  title: "Mathkari Number Lab",
  description:
    "Practise square numbers, cube numbers, powers of 2, prime numbers and divisibility tests with instant feedback.",
};

export default function Home() {
  return <NumberLab />;
}
