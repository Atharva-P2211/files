// js/data/challenges.js
const CHALLENGES = [
  {
    id: 1,
    title: "FizzBuzz Classic",
    difficulty: "easy",
    description: "Print numbers from 1 to N. For multiples of 3 print 'Fizz', for multiples of 5 print 'Buzz', for multiples of both print 'FizzBuzz'.",
    input: "N = 15",
    output: "1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz"
  },
  {
    id: 2,
    title: "Palindrome Check",
    difficulty: "easy",
    description: "Given a string, return True if it reads the same forwards and backwards (ignoring spaces and case), else False.",
    input: '"A man a plan a canal Panama"',
    output: "True"
  },
  {
    id: 3,
    title: "Two Sum",
    difficulty: "medium",
    description: "Given an array of integers nums and a target integer, return the indices of the two numbers that add up to target.",
    input: "nums = [2, 7, 11, 15], target = 9",
    output: "[0, 1]"
  },
  {
    id: 4,
    title: "Reverse Linked List",
    difficulty: "medium",
    description: "Reverse a singly linked list and return the new head. You may iterate or recurse.",
    input: "1 → 2 → 3 → 4 → 5",
    output: "5 → 4 → 3 → 2 → 1"
  },
  {
    id: 5,
    title: "Fibonacci Sequence",
    difficulty: "easy",
    description: "Return the Nth Fibonacci number. The sequence starts: 0, 1, 1, 2, 3, 5, 8, ... Use an efficient approach.",
    input: "N = 10",
    output: "55"
  },
  {
    id: 6,
    title: "Maximum Subarray",
    difficulty: "medium",
    description: "Given an integer array nums, find the contiguous subarray with the largest sum and return that sum. (Kadane's algorithm)",
    input: "[-2, 1, -3, 4, -1, 2, 1, -5, 4]",
    output: "6"
  },
  {
    id: 7,
    title: "Valid Parentheses",
    difficulty: "easy",
    description: "Given a string containing '(', ')', '{', '}', '[' and ']', determine if the input string is valid (properly opened and closed).",
    input: '"({[]})"',
    output: "True"
  },
  {
    id: 8,
    title: "Binary Search",
    difficulty: "easy",
    description: "Implement binary search. Given a sorted array and a target, return the index of target, or -1 if not found.",
    input: "nums = [1, 3, 5, 7, 9, 11], target = 7",
    output: "3"
  },
  {
    id: 9,
    title: "Count Islands",
    difficulty: "hard",
    description: "Given a 2D grid of '1's (land) and '0's (water), count the number of islands (connected land cells).",
    input: `[["1","1","0","0"],\n ["1","1","0","0"],\n ["0","0","1","0"],\n ["0","0","0","1"]]`,
    output: "3"
  },
  {
    id: 10,
    title: "Roman Numerals",
    difficulty: "medium",
    description: "Convert an integer to its Roman numeral representation. Input will be between 1 and 3999.",
    input: "num = 1994",
    output: "MCMXCIV"
  }
];

function getRandomChallenge() {
  return CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
}
