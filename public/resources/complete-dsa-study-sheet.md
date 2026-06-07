# Complete DSA Study Sheet for Technical Interviews

## How to Use This Sheet

Use this sheet as a structured interview-preparation roadmap. Do not only memorize definitions. For every topic, learn the idea, implement it from scratch, solve pattern-based problems, and explain time and space complexity clearly.

A strong interview answer usually follows this order:

1. Understand the problem and clarify inputs/outputs.
2. Discuss brute force first.
3. Identify the pattern.
4. Optimize using the right data structure or algorithm.
5. Dry-run with examples.
6. Discuss edge cases.
7. State time and space complexity.

---

# 1. Core Complexity Analysis

## Big O Notation

Big O describes how runtime or memory grows as input size grows.

| Complexity | Meaning       | Example                  |
| ---------- | ------------- | ------------------------ |
| O(1)       | Constant time | Accessing array index    |
| O(log n)   | Logarithmic   | Binary search            |
| O(n)       | Linear        | One loop                 |
| O(n log n) | Linearithmic  | Merge sort               |
| O(n²)      | Quadratic     | Nested loops             |
| O(2ⁿ)      | Exponential   | Subsets recursion        |
| O(n!)      | Factorial     | Permutations brute force |

## Interview Strategy

Always ask:

- Can I reduce repeated work?
- Can sorting help?
- Can hashing help?
- Can two pointers help?
- Can I use prefix sums?
- Is there overlapping subproblem structure?
- Can I model it as a graph?

---

# 2. Arrays

Arrays store elements in contiguous memory and allow O(1) indexed access.

## Key Operations

| Operation               | Time           |
| ----------------------- | -------------- |
| Access by index         | O(1)           |
| Search unsorted         | O(n)           |
| Insert/delete at end    | O(1) amortized |
| Insert/delete at middle | O(n)           |

## Prefix Sum

Used when many range-sum queries are needed.

```text
prefix[i] = nums[0] + nums[1] + ... + nums[i - 1]
sum(l, r) = prefix[r + 1] - prefix[l]
```

Common questions:

- Range Sum Query
- Subarray Sum Equals K
- Maximum Size Subarray Sum Equals K

## Kadane’s Algorithm

Used for maximum subarray sum.

```text
current = nums[0]
best = nums[0]

for i from 1 to n-1:
    current = max(nums[i], current + nums[i])
    best = max(best, current)
```

Time: O(n), Space: O(1)

Common questions:

- Maximum Subarray
- Maximum Product Subarray
- Circular Maximum Subarray

## Difference Array

Used for efficient range updates.

```text
diff[l] += x
diff[r + 1] -= x
```

Common questions:

- Range Addition
- Car Pooling
- Corporate Flight Bookings

---

# 3. Strings

Strings are arrays of characters, but many problems require pattern recognition.

## Frequency Counting

Use hashmap or fixed-size array.

Common questions:

- Valid Anagram
- Group Anagrams
- Minimum Window Substring
- Permutation in String

## Two Pointers on Strings

Common questions:

- Valid Palindrome
- Reverse String
- Backspace String Compare
- Valid Palindrome II

## Sliding Window on Strings

Common questions:

- Longest Substring Without Repeating Characters
- Minimum Window Substring
- Longest Repeating Character Replacement
- Find All Anagrams in a String

---

# 4. Hash Maps and Hash Sets

Hash maps store key-value pairs and usually provide O(1) average lookup.

Use hashing when:

- Need fast lookup.
- Need frequency count.
- Need detect duplicates.
- Need map value to index.
- Need store previously seen state.

Common questions:

- Two Sum
- Contains Duplicate
- Longest Consecutive Sequence
- Subarray Sum Equals K
- Group Anagrams

---

# 5. Two Pointers

Two pointers are used when processing from both ends or maintaining two moving positions.

## Opposite Direction

Useful after sorting or for palindrome checks.

Questions:

- Two Sum II
- 3Sum
- Container With Most Water
- Valid Palindrome

## Same Direction

Useful for removing duplicates or partitioning.

Questions:

- Remove Duplicates from Sorted Array
- Move Zeroes
- Sort Colors

Strategy:

- Is the array sorted?
- Can sorting help?
- Can I move left/right based on comparison?

---

# 6. Sliding Window

Used for contiguous subarray or substring problems.

Template:

```text
left = 0
for right in range(n):
    add nums[right]

    while condition invalid:
        remove nums[left]
        left += 1

    update answer
```

Time: O(n)

Common questions:

- Maximum Average Subarray
- Longest Substring Without Repeating Characters
- Minimum Window Substring
- Longest Repeating Character Replacement

---

# 7. Stack

Stack follows Last In First Out.

Common uses:

- Valid parentheses
- Monotonic stack
- Undo operations
- Expression evaluation
- DFS simulation

## Monotonic Stack

Maintains increasing or decreasing order.

Common questions:

- Daily Temperatures
- Next Greater Element
- Largest Rectangle in Histogram
- Trapping Rain Water
- Remove K Digits

Strategy:

- For each element, pop while condition is violated.
- Use popped element to calculate answer.

---

# 8. Queue and Deque

Queue follows First In First Out. Deque supports push/pop from both ends.

Common uses:

- BFS
- Sliding window maximum
- Level order traversal

## Monotonic Deque

Used for max/min in sliding window.

Common question:

- Sliding Window Maximum

Time: O(n)

---

# 9. Linked List

Linked lists store nodes connected by pointers.

## Fast and Slow Pointers

Used for:

- Cycle detection
- Middle node
- Palindrome linked list

Questions:

- Linked List Cycle
- Middle of Linked List
- Happy Number
- Palindrome Linked List

## Reversal

Questions:

- Reverse Linked List
- Reverse Nodes in k-Group
- Reverse Linked List II

## Dummy Node

Useful for simplifying insert/delete at head.

Questions:

- Merge Two Sorted Lists
- Remove Nth Node From End
- Add Two Numbers

---

# 10. Binary Search

Binary search is used when answer space is sorted or monotonic.

## Basic Binary Search

Use when searching in sorted array.

Time: O(log n)

## Binary Search on Answer

Use when:

- Need minimum feasible value.
- Need maximum valid value.
- Condition is monotonic.

Questions:

- Koko Eating Bananas
- Capacity to Ship Packages
- Split Array Largest Sum
- Minimum Number of Days to Make Bouquets

Template:

```text
left, right = possible range

while left < right:
    mid = (left + right) // 2
    if feasible(mid):
        right = mid
    else:
        left = mid + 1

return left
```

---

# 11. Sorting

Sorting often simplifies problems.

| Algorithm      |   Average Time | Stable |
| -------------- | -------------: | ------ |
| Bubble Sort    |          O(n²) | Yes    |
| Selection Sort |          O(n²) | No     |
| Insertion Sort |          O(n²) | Yes    |
| Merge Sort     |     O(n log n) | Yes    |
| Quick Sort     | O(n log n) avg | No     |
| Heap Sort      |     O(n log n) | No     |

Common uses:

- Intervals
- Greedy
- Two pointers
- Sweep line
- Custom comparator

Questions:

- Merge Intervals
- Meeting Rooms
- Non-overlapping Intervals
- Sort Colors
- Largest Number

---

# 12. Recursion and Backtracking

Recursion solves a problem by solving smaller versions of itself.

Must know:

- Base case
- Recursive case
- Call stack
- Return values
- Backtracking state

Backtracking template:

```text
def backtrack(path, choices):
    if goal reached:
        add path
        return

    for choice in choices:
        choose
        backtrack(path, new_choices)
        undo choice
```

Questions:

- Subsets
- Permutations
- Combination Sum
- Generate Parentheses
- N-Queens
- Word Search
- Sudoku Solver

---

# 13. Trees

Trees are hierarchical data structures.

## Binary Tree Traversals

Preorder: root, left, right  
Inorder: left, root, right  
Postorder: left, right, root  
Level order: BFS using queue

Questions:

- Maximum Depth
- Diameter of Binary Tree
- Invert Binary Tree
- Same Tree
- Binary Tree Level Order Traversal

## Binary Search Tree

BST property:

```text
left subtree < root < right subtree
```

Questions:

- Validate BST
- Lowest Common Ancestor
- Kth Smallest Element
- Insert/Delete in BST

---

# 14. Heaps / Priority Queues

Heap gives fast access to min or max element.

| Operation |     Time |
| --------- | -------: |
| Push      | O(log n) |
| Pop       | O(log n) |
| Peek      |     O(1) |

Use heap when:

- Need top K.
- Need smallest/largest repeatedly.
- Need dynamic ordering.

Questions:

- Kth Largest Element
- Top K Frequent Elements
- Merge K Sorted Lists
- Find Median from Data Stream
- Task Scheduler

---

# 15. Graphs

Graphs contain nodes and edges.

Adjacency list:

```text
graph[u] = [v1, v2, ...]
```

## BFS

Used for shortest path in unweighted graph.

Questions:

- Number of Islands
- Rotting Oranges
- Word Ladder
- Shortest Path in Binary Matrix

## DFS

Used for traversal, connected components, cycle detection.

Questions:

- Clone Graph
- Course Schedule
- Pacific Atlantic Water Flow
- Surrounded Regions

## Topological Sort

Used for dependency ordering in directed acyclic graphs.

Questions:

- Course Schedule
- Course Schedule II
- Alien Dictionary

## Union Find

Used for dynamic connectivity.

Operations:

- find(x)
- union(x, y)

Questions:

- Number of Connected Components
- Redundant Connection
- Accounts Merge
- Kruskal MST

---

# 16. Shortest Path Algorithms

## BFS

Use for unweighted graphs.

## Dijkstra

Use for weighted graph with non-negative weights.

Time with heap: O((V + E) log V)

Questions:

- Network Delay Time
- Path With Minimum Effort
- Cheapest Flights Within K Stops

## Bellman-Ford

Handles negative edges.

Time: O(VE)

## Floyd-Warshall

All-pairs shortest path.

Time: O(V³)

---

# 17. Greedy Algorithms

Greedy chooses the locally best option.

Greedy often works when:

- Sorting helps.
- Local choice leads to global optimum.
- Problem has exchange property.

Questions:

- Jump Game
- Gas Station
- Non-overlapping Intervals
- Minimum Number of Arrows
- Partition Labels
- Task Scheduler

Always explain why the greedy choice is safe.

---

# 18. Intervals

Intervals are usually solved by sorting start/end times.

Questions:

- Merge Intervals
- Insert Interval
- Meeting Rooms
- Meeting Rooms II
- Non-overlapping Intervals
- Minimum Arrows to Burst Balloons

Merge strategy:

- Sort by start.
- If current.start <= previous.end, merge.
- Else add new interval.

---

# 19. Dynamic Programming

DP is used when problem has:

- Overlapping subproblems
- Optimal substructure

Steps:

1. Define state.
2. Define transition.
3. Define base case.
4. Choose top-down or bottom-up.
5. Optimize space if possible.

## 1D DP

Questions:

- Climbing Stairs
- House Robber
- Decode Ways
- Coin Change

## 2D DP

Questions:

- Unique Paths
- Minimum Path Sum
- Longest Common Subsequence
- Edit Distance

## Knapsack

Types:

- 0/1 Knapsack
- Unbounded Knapsack
- Subset Sum
- Partition Equal Subset Sum

## DP on Strings

Questions:

- Longest Palindromic Substring
- Longest Common Subsequence
- Edit Distance
- Distinct Subsequences

## DP on Trees

Questions:

- House Robber III
- Binary Tree Maximum Path Sum

DP interview questions:

- What changes between subproblems?
- What parameters define a state?
- What decision is made at each state?
- Can I memoize recursion?

---

# 20. Tries

Trie is a prefix tree.

Common uses:

- Prefix search
- Word dictionary
- Autocomplete
- Word search

Questions:

- Implement Trie
- Word Search II
- Design Add and Search Words
- Replace Words

---

# 21. Bit Manipulation

Useful for sets, parity, and optimization.

| Operation   | Meaning                 |
| ----------- | ----------------------- |
| x & 1       | Check odd/even          |
| x >> 1      | Divide by 2             |
| x << 1      | Multiply by 2           |
| x ^ x = 0   | XOR cancels same values |
| x & (x - 1) | Remove last set bit     |

Questions:

- Single Number
- Counting Bits
- Missing Number
- Sum of Two Integers
- Subsets using bitmask

---

# 22. Math for Interviews

Important topics:

- Prime numbers
- GCD / LCM
- Modular arithmetic
- Sieve of Eratosthenes
- Fast exponentiation
- Combinatorics
- Probability basics

Questions:

- Count Primes
- Pow(x, n)
- Happy Number
- Plus One
- Integer Break

---

# 23. Design Problems

These test data structure selection.

Questions:

- LRU Cache
- LFU Cache
- Min Stack
- Twitter Design
- Randomized Set
- Time Based Key-Value Store
- Design Add and Search Words

Strategy:

- What operations are required?
- Required time complexity?
- Which structure supports each operation?
- Can two structures combine well?

Examples:

- LRU Cache = HashMap + Doubly Linked List
- Min Stack = Stack + Min Stack
- Median Finder = Two Heaps

---

# 24. Common Interview Problem Patterns

Pattern checklist:

- Contiguous subarray/substring → Sliding Window or Prefix Sum
- Sorted array → Binary Search or Two Pointers
- Need top K → Heap
- Need fast lookup → HashMap/HashSet
- Need all combinations → Backtracking
- Dependency/order → Topological Sort
- Connectivity → DFS/BFS/Union Find
- Optimization with repeated subproblems → DP
- Intervals → Sorting + Greedy
- Tree hierarchy → DFS/BFS recursion
- Shortest unweighted path → BFS
- Shortest weighted path → Dijkstra

---

# 25. Edge Cases to Always Check

- Empty input
- One element
- Duplicate values
- Negative numbers
- Very large input
- Already sorted input
- Reverse sorted input
- All same values
- No valid answer
- Multiple valid answers
- Overflow risk
- Null pointers in linked lists/trees

---

# 26. Interview Communication Template

Say:

1. “Let me clarify the input and output.”
2. “A brute-force approach would be...”
3. “This costs O(...). We can optimize using...”
4. “The reason this works is...”
5. “Let me dry-run on the sample.”
6. “Edge cases are...”
7. “Final complexity is...”

---

# 27. High-Value Practice Questions

## Arrays and Hashing

- Two Sum
- Contains Duplicate
- Product of Array Except Self
- Group Anagrams
- Longest Consecutive Sequence

## Two Pointers

- Valid Palindrome
- 3Sum
- Container With Most Water
- Trapping Rain Water

## Sliding Window

- Best Time to Buy and Sell Stock
- Longest Substring Without Repeating Characters
- Minimum Window Substring

## Stack

- Valid Parentheses
- Min Stack
- Daily Temperatures
- Largest Rectangle in Histogram

## Binary Search

- Binary Search
- Search Rotated Sorted Array
- Koko Eating Bananas
- Median of Two Sorted Arrays

## Trees

- Invert Binary Tree
- Maximum Depth
- Diameter of Binary Tree
- Lowest Common Ancestor
- Serialize and Deserialize Binary Tree

## Graphs

- Number of Islands
- Clone Graph
- Course Schedule
- Pacific Atlantic Water Flow
- Word Ladder

## DP

- Climbing Stairs
- House Robber
- Coin Change
- Longest Common Subsequence
- Edit Distance

## Design

- LRU Cache
- Time Based Key-Value Store
- Design Twitter
- Median Finder

---

# 28. Preparation Plan

## Beginner Stage

Focus:

- Arrays
- Strings
- Hashing
- Two pointers
- Sliding window
- Stack
- Linked list

Goal: Solve 80–120 easy/medium problems.

## Intermediate Stage

Focus:

- Binary search
- Trees
- Graph BFS/DFS
- Backtracking
- Heap
- Intervals
- Greedy

Goal: Solve 150–250 mixed problems.

## Advanced Stage

Focus:

- Dynamic programming
- Advanced graphs
- Tries
- Union Find
- Segment Tree basics
- System-design coding rounds

Goal: Solve 300+ problems with explanation confidence.

---

# 29. Final Advice

The best candidates do not only solve many problems. They recognize patterns, explain clearly, write clean code, and debug calmly.

For every problem, write:

- Pattern used
- Key idea
- Complexity
- Mistakes made
- Edge cases

Review this notebook weekly.
