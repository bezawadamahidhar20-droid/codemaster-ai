import { Problem, Difficulty, ProblemStatus } from '../types';

export const problems: Problem[] = [
  {
    id: 1,
    title: "Two Sum",
    slug: "two-sum",
    difficulty: "Easy",
    topics: ["Array", "Hash Table"],
    companies: ["Google", "Amazon", "Apple", "Microsoft", "Meta"],
    acceptance: 49.2,
    frequency: 95,
    description: `Given an array of integers \`nums\` and an integer \`target\`, return *indices of the two numbers such that they add up to* \`target\`.

You may assume that each input would have **exactly one solution**, and you may not use the same element twice.

You can return the answer in any order.`,
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]." },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
      { input: "nums = [3,3], target = 6", output: "[0,1]" }
    ],
    constraints: ["2 ≤ nums.length ≤ 10⁴", "-10⁹ ≤ nums[i] ≤ 10⁹", "-10⁹ ≤ target ≤ 10⁹", "Only one valid answer exists."],
    hints: ["Try using a hash map to store the complement of each number.", "For each element x, check if target - x exists in the map."],
    starterCode: {
      python: `def twoSum(nums: list[int], target: int) -> list[int]:\n    # Your solution here\n    pass`,
      javascript: `function twoSum(nums, target) {\n    // Your solution here\n};`,
      typescript: `function twoSum(nums: number[], target: number): number[] {\n    // Your solution here\n};`,
      java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Your solution here\n    }\n};`,
      c: `#include <stdlib.h>

int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    // Your solution here
    *returnSize = 0;
    return NULL;
}`,
      go: `func twoSum(nums []int, target int) []int {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n        // Your solution here\n    }\n}`
    },
    solution: `def twoSum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in seen:\n            return [seen[complement], i]\n        seen[num] = i`,
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    status: "solved",
    tags: ["array", "hash-table", "beginner-friendly"],
  },
  {
    id: 2,
    title: "Add Two Numbers",
    slug: "add-two-numbers",
    difficulty: "Medium",
    topics: ["Linked List", "Math", "Recursion"],
    companies: ["Amazon", "Microsoft", "Bloomberg", "Apple"],
    acceptance: 40.5,
    frequency: 78,
    description: `You are given two **non-empty** linked lists representing two non-negative integers. The digits are stored in **reverse order**, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.

You may assume the two numbers do not contain any leading zero, except the number 0 itself.`,
    examples: [
      { input: "l1 = [2,4,3], l2 = [5,6,4]", output: "[7,0,8]", explanation: "342 + 465 = 807." },
      { input: "l1 = [0], l2 = [0]", output: "[0]" },
      { input: "l1 = [9,9,9,9,9,9,9], l2 = [9,9,9,9]", output: "[8,9,9,9,0,0,0,1]" }
    ],
    constraints: ["The number of nodes in each linked list is in the range [1, 100].", "0 ≤ Node.val ≤ 9", "It is guaranteed that the list represents a number that does not have leading zeros."],
    hints: ["Traverse both lists simultaneously.", "Keep track of carry for each digit position."],
    starterCode: {
      python: `class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\ndef addTwoNumbers(l1: ListNode, l2: ListNode) -> ListNode:\n    pass`,
      javascript: `function addTwoNumbers(l1, l2) {\n    // Your solution here\n};`,
      typescript: `function addTwoNumbers(l1: ListNode | null, l2: ListNode | null): ListNode | null {\n    // Your solution here\n};`,
      java: `class Solution {\n    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {\n        // Your solution here\n    }\n};`,
      c: `struct ListNode {
    int val;
    struct ListNode *next;
};

struct ListNode* addTwoNumbers(struct ListNode* l1, struct ListNode* l2) {
    // Your solution here
    return NULL;
}`,
      go: `func addTwoNumbers(l1 *ListNode, l2 *ListNode) *ListNode {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn add_two_numbers(l1: Option<Box<ListNode>>, l2: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n        // Your solution here\n    }\n}`
    },
    solution: `def addTwoNumbers(l1, l2):\n    dummy = ListNode(0)\n    current = dummy\n    carry = 0\n    while l1 or l2 or carry:\n        val = carry\n        if l1: val += l1.val; l1 = l1.next\n        if l2: val += l2.val; l2 = l2.next\n        carry, val = divmod(val, 10)\n        current.next = ListNode(val)\n        current = current.next\n    return dummy.next`,
    timeComplexity: "O(max(m,n))",
    spaceComplexity: "O(max(m,n))",
    status: "attempted",
    tags: ["linked-list", "math"],
  },
  {
    id: 3,
    title: "Longest Substring Without Repeating Characters",
    slug: "longest-substring-without-repeating-characters",
    difficulty: "Medium",
    topics: ["Hash Table", "String", "Sliding Window"],
    companies: ["Amazon", "Bloomberg", "Uber", "Facebook", "Tencent"],
    acceptance: 33.9,
    frequency: 88,
    description: `Given a string \`s\`, find the length of the **longest substring** without repeating characters.`,
    examples: [
      { input: 's = "abcabcbb"', output: "3", explanation: 'The answer is "abc", with the length of 3.' },
      { input: 's = "bbbbb"', output: "1", explanation: 'The answer is "b", with the length of 1.' },
      { input: 's = "pwwkew"', output: "3", explanation: 'The answer is "wke", with the length of 3.' }
    ],
    constraints: ["0 ≤ s.length ≤ 5 * 10⁴", "s consists of English letters, digits, symbols and spaces."],
    hints: ["Use the sliding window technique.", "Maintain a set of characters in the current window."],
    starterCode: {
      python: `def lengthOfLongestSubstring(s: str) -> int:\n    pass`,
      javascript: `function lengthOfLongestSubstring(s) {\n    // Your solution here\n};`,
      typescript: `function lengthOfLongestSubstring(s: string): number {\n    // Your solution here\n};`,
      java: `class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        // Your solution here\n    }\n};`,
      c: `int lengthOfLongestSubstring(char* s) {
    // Your solution here
    return 0;
}`,
      go: `func lengthOfLongestSubstring(s string) int {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn length_of_longest_substring(s: String) -> i32 {\n        // Your solution here\n    }\n}`
    },
    solution: `def lengthOfLongestSubstring(s):\n    char_map = {}\n    left = 0\n    max_len = 0\n    for right, char in enumerate(s):\n        if char in char_map and char_map[char] >= left:\n            left = char_map[char] + 1\n        char_map[char] = right\n        max_len = max(max_len, right - left + 1)\n    return max_len`,
    timeComplexity: "O(n)",
    spaceComplexity: "O(min(m,n))",
    status: "unsolved",
    tags: ["string", "sliding-window"],
  },
  {
    id: 4,
    title: "Median of Two Sorted Arrays",
    slug: "median-of-two-sorted-arrays",
    difficulty: "Hard",
    topics: ["Array", "Binary Search", "Divide and Conquer"],
    companies: ["Google", "Amazon", "Adobe", "Apple"],
    acceptance: 37.4,
    frequency: 72,
    description: `Given two sorted arrays \`nums1\` and \`nums2\` of size \`m\` and \`n\` respectively, return **the median** of the two sorted arrays.

The overall run time complexity should be \`O(log (m+n))\`.`,
    examples: [
      { input: "nums1 = [1,3], nums2 = [2]", output: "2.00000", explanation: "merged array = [1,2,3] and median is 2." },
      { input: "nums1 = [1,2], nums2 = [3,4]", output: "2.50000", explanation: "merged array = [1,2,3,4] and median is (2 + 3) / 2 = 2.5." }
    ],
    constraints: ["nums1.length == m", "nums2.length == n", "0 ≤ m ≤ 1000", "0 ≤ n ≤ 1000", "1 ≤ m + n ≤ 2000"],
    hints: ["Use binary search on the smaller array.", "Find the correct partition point."],
    starterCode: {
      python: `def findMedianSortedArrays(nums1: list[int], nums2: list[int]) -> float:\n    pass`,
      javascript: `function findMedianSortedArrays(nums1, nums2) {\n    // Your solution here\n};`,
      typescript: `function findMedianSortedArrays(nums1: number[], nums2: number[]): number {\n    // Your solution here\n};`,
      java: `class Solution {\n    public double findMedianSortedArrays(int[] nums1, int[] nums2) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {\n        // Your solution here\n    }\n};`,
      c: `double findMedianSortedArrays(int* nums1, int nums1Size, int* nums2, int nums2Size) {
    // Your solution here
    return 0.0;
}`,
      go: `func findMedianSortedArrays(nums1 []int, nums2 []int) float64 {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn find_median_sorted_arrays(nums1: Vec<i32>, nums2: Vec<i32>) -> f64 {\n        // Your solution here\n    }\n}`
    },
    solution: `def findMedianSortedArrays(nums1, nums2):\n    if len(nums1) > len(nums2):\n        nums1, nums2 = nums2, nums1\n    m, n = len(nums1), len(nums2)\n    lo, hi = 0, m\n    while lo <= hi:\n        i = (lo + hi) // 2\n        j = (m + n + 1) // 2 - i\n        max_left1 = float('-inf') if i == 0 else nums1[i-1]\n        min_right1 = float('inf') if i == m else nums1[i]\n        max_left2 = float('-inf') if j == 0 else nums2[j-1]\n        min_right2 = float('inf') if j == n else nums2[j]\n        if max_left1 <= min_right2 and max_left2 <= min_right1:\n            if (m + n) % 2 == 0:\n                return (max(max_left1, max_left2) + min(min_right1, min_right2)) / 2\n            return max(max_left1, max_left2)\n        elif max_left1 > min_right2:\n            hi = i - 1\n        else:\n            lo = i + 1`,
    timeComplexity: "O(log(min(m,n)))",
    spaceComplexity: "O(1)",
    status: "unsolved",
    isPremium: false,
    tags: ["binary-search", "divide-conquer"],
  },
  {
    id: 5,
    title: "Longest Palindromic Substring",
    slug: "longest-palindromic-substring",
    difficulty: "Medium",
    topics: ["String", "Dynamic Programming"],
    companies: ["Amazon", "Microsoft", "Bloomberg"],
    acceptance: 32.5,
    frequency: 74,
    description: `Given a string \`s\`, return *the longest palindromic substring* in \`s\`.`,
    examples: [
      { input: 's = "babad"', output: '"bab"', explanation: '"aba" is also a valid answer.' },
      { input: 's = "cbbd"', output: '"bb"' }
    ],
    constraints: ["1 ≤ s.length ≤ 1000", "s consist of only digits and English letters."],
    hints: ["Expand around center for each character.", "Consider both odd and even length palindromes."],
    starterCode: {
      python: `def longestPalindrome(s: str) -> str:\n    pass`,
      javascript: `function longestPalindrome(s) {\n    // Your solution here\n};`,
      typescript: `function longestPalindrome(s: string): string {\n    // Your solution here\n};`,
      java: `class Solution {\n    public String longestPalindrome(String s) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    string longestPalindrome(string s) {\n        // Your solution here\n    }\n};`,
      c: `char* longestPalindrome(char* s) {
    // Your solution here
    return s;
}`,
      go: `func longestPalindrome(s string) string {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn longest_palindrome(s: String) -> String {\n        // Your solution here\n    }\n}`
    },
    solution: `def longestPalindrome(s):\n    res = ""\n    for i in range(len(s)):\n        for odd, even in [(i,i), (i,i+1)]:\n            l, r = odd, even\n            while l >= 0 and r < len(s) and s[l] == s[r]:\n                if r - l + 1 > len(res):\n                    res = s[l:r+1]\n                l -= 1; r += 1\n    return res`,
    timeComplexity: "O(n²)",
    spaceComplexity: "O(1)",
    status: "unsolved",
    tags: ["dp", "string"],
  },
  {
    id: 6,
    title: "Maximum Subarray",
    slug: "maximum-subarray",
    difficulty: "Medium",
    topics: ["Array", "Divide and Conquer", "Dynamic Programming"],
    companies: ["Amazon", "Apple", "LinkedIn", "Microsoft"],
    acceptance: 50.2,
    frequency: 82,
    description: `Given an integer array \`nums\`, find the subarray with the largest sum, and return its sum.`,
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", explanation: "The subarray [4,-1,2,1] has the largest sum 6." },
      { input: "nums = [1]", output: "1" },
      { input: "nums = [5,4,-1,7,8]", output: "23" }
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    hints: ["Use Kadane's algorithm.", "Keep track of current sum and max sum."],
    starterCode: {
      python: `def maxSubArray(nums: list[int]) -> int:\n    pass`,
      javascript: `function maxSubArray(nums) {\n    // Your solution here\n};`,
      typescript: `function maxSubArray(nums: number[]): number {\n    // Your solution here\n};`,
      java: `class Solution {\n    public int maxSubArray(int[] nums) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    int maxSubArray(vector<int>& nums) {\n        // Your solution here\n    }\n};`,
      c: `int maxSubArray(int* nums, int numsSize) {
    // Your solution here
    return 0;
}`,
      go: `func maxSubArray(nums []int) int {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n        // Your solution here\n    }\n}`
    },
    solution: `def maxSubArray(nums):\n    max_sum = current = nums[0]\n    for num in nums[1:]:\n        current = max(num, current + num)\n        max_sum = max(max_sum, current)\n    return max_sum`,
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    status: "solved",
    tags: ["dp", "kadane", "array"],
  },
  {
    id: 7,
    title: "Valid Parentheses",
    slug: "valid-parentheses",
    difficulty: "Easy",
    topics: ["String", "Stack"],
    companies: ["Google", "Amazon", "Facebook", "Bloomberg", "Microsoft"],
    acceptance: 40.8,
    frequency: 86,
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    examples: [
      { input: 's = "()"', output: "true" },
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" }
    ],
    constraints: ["1 ≤ s.length ≤ 10⁴", "s consists of parentheses only '()[]{}'."],
    hints: ["Use a stack data structure.", "Push opening brackets, pop and check closing brackets."],
    starterCode: {
      python: `def isValid(s: str) -> bool:\n    pass`,
      javascript: `function isValid(s) {\n    // Your solution here\n};`,
      typescript: `function isValid(s: string): boolean {\n    // Your solution here\n};`,
      java: `class Solution {\n    public boolean isValid(String s) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool isValid(string s) {\n        // Your solution here\n    }\n};`,
      c: `#include <stdbool.h>

bool isValid(char* s) {
    // Your solution here
    return false;
}`,
      go: `func isValid(s string) bool {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn is_valid(s: String) -> bool {\n        // Your solution here\n    }\n}`
    },
    solution: `def isValid(s):\n    stack = []\n    mapping = {')': '(', '}': '{', ']': '['}\n    for char in s:\n        if char in mapping:\n            if not stack or stack[-1] != mapping[char]:\n                return False\n            stack.pop()\n        else:\n            stack.append(char)\n    return not stack`,
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    status: "solved",
    tags: ["stack", "string"],
  },
  {
    id: 8,
    title: "Merge Two Sorted Lists",
    slug: "merge-two-sorted-lists",
    difficulty: "Easy",
    topics: ["Linked List", "Recursion"],
    companies: ["Amazon", "Microsoft", "Apple"],
    acceptance: 62.3,
    frequency: 79,
    description: `You are given the heads of two sorted linked lists \`list1\` and \`list2\`.

Merge the two lists into one **sorted** list. The list should be made by splicing together the nodes of the first two lists.

Return *the head of the merged linked list*.`,
    examples: [
      { input: "list1 = [1,2,4], list2 = [1,3,4]", output: "[1,1,2,3,4,4]" },
      { input: "list1 = [], list2 = []", output: "[]" },
      { input: "list1 = [], list2 = [0]", output: "[0]" }
    ],
    constraints: ["The number of nodes in both lists is in the range [0, 50].", "-100 ≤ Node.val ≤ 100"],
    hints: ["Use a dummy node to simplify the code.", "Compare and advance pointers."],
    starterCode: {
      python: `def mergeTwoLists(list1, list2):\n    pass`,
      javascript: `function mergeTwoLists(list1, list2) {\n    // Your solution here\n};`,
      typescript: `function mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null {\n    // Your solution here\n};`,
      java: `class Solution {\n    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {\n        // Your solution here\n    }\n};`,
      c: `struct ListNode {
    int val;
    struct ListNode *next;
};

struct ListNode* mergeTwoLists(struct ListNode* list1, struct ListNode* list2) {
    // Your solution here
    return NULL;
}`,
      go: `func mergeTwoLists(list1 *ListNode, list2 *ListNode) *ListNode {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn merge_two_lists(list1: Option<Box<ListNode>>, list2: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n        // Your solution here\n    }\n}`
    },
    solution: `def mergeTwoLists(l1, l2):\n    dummy = ListNode(0)\n    current = dummy\n    while l1 and l2:\n        if l1.val <= l2.val:\n            current.next = l1; l1 = l1.next\n        else:\n            current.next = l2; l2 = l2.next\n        current = current.next\n    current.next = l1 or l2\n    return dummy.next`,
    timeComplexity: "O(m+n)",
    spaceComplexity: "O(1)",
    status: "solved",
    tags: ["linked-list", "recursion"],
  },
  {
    id: 9,
    title: "Climbing Stairs",
    slug: "climbing-stairs",
    difficulty: "Easy",
    topics: ["Math", "Dynamic Programming", "Memoization"],
    companies: ["Amazon", "Google", "Adobe", "Apple"],
    acceptance: 52.1,
    frequency: 76,
    description: `You are climbing a staircase. It takes \`n\` steps to reach the top.

Each time you can either climb \`1\` or \`2\` steps. In how many distinct ways can you climb to the top?`,
    examples: [
      { input: "n = 2", output: "2", explanation: "There are two ways to climb to the top. 1. 1 step + 1 step; 2. 2 steps" },
      { input: "n = 3", output: "3", explanation: "There are three ways: 1+1+1, 1+2, 2+1" }
    ],
    constraints: ["1 ≤ n ≤ 45"],
    hints: ["This is basically Fibonacci sequence.", "dp[i] = dp[i-1] + dp[i-2]"],
    starterCode: {
      python: `def climbStairs(n: int) -> int:\n    pass`,
      javascript: `function climbStairs(n) {\n    // Your solution here\n};`,
      typescript: `function climbStairs(n: number): number {\n    // Your solution here\n};`,
      java: `class Solution {\n    public int climbStairs(int n) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    int climbStairs(int n) {\n        // Your solution here\n    }\n};`,
      c: `int climbStairs(int n) {
    // Your solution here
    return 0;
}`,
      go: `func climbStairs(n int) int {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn climb_stairs(n: i32) -> i32 {\n        // Your solution here\n    }\n}`
    },
    solution: `def climbStairs(n):\n    if n <= 2: return n\n    a, b = 1, 2\n    for _ in range(3, n+1):\n        a, b = b, a + b\n    return b`,
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    status: "solved",
    tags: ["dp", "fibonacci"],
  },
  {
    id: 10,
    title: "Binary Tree Level Order Traversal",
    slug: "binary-tree-level-order-traversal",
    difficulty: "Medium",
    topics: ["Tree", "BFS", "Binary Tree"],
    companies: ["Amazon", "Facebook", "Microsoft", "Bloomberg"],
    acceptance: 65.2,
    frequency: 80,
    description: `Given the \`root\` of a binary tree, return *the level order traversal of its nodes' values* (i.e., from left to right, level by level).`,
    examples: [
      { input: "root = [3,9,20,null,null,15,7]", output: "[[3],[9,20],[15,7]]" },
      { input: "root = [1]", output: "[[1]]" },
      { input: "root = []", output: "[]" }
    ],
    constraints: ["The number of nodes in the tree is in the range [0, 2000].", "-1000 ≤ Node.val ≤ 1000"],
    hints: ["Use BFS with a queue.", "Process level by level."],
    starterCode: {
      python: `from collections import deque\ndef levelOrder(root) -> list[list[int]]:\n    pass`,
      javascript: `function levelOrder(root) {\n    // Your solution here\n};`,
      typescript: `function levelOrder(root: TreeNode | null): number[][] {\n    // Your solution here\n};`,
      java: `class Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<vector<int>> levelOrder(TreeNode* root) {\n        // Your solution here\n    }\n};`,
      c: `struct TreeNode {
    int val;
    struct TreeNode *left;
    struct TreeNode *right;
};

/**
 * Return an array of arrays of size *returnSize.
 * The sizes of the arrays are returned as *returnColumnSizes.
 */
int** levelOrder(struct TreeNode* root, int* returnSize, int** returnColumnSizes) {
    // Your solution here
    *returnSize = 0;
    return NULL;
}`,
      go: `func levelOrder(root *TreeNode) [][]int {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn level_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {\n        // Your solution here\n    }\n}`
    },
    solution: `def levelOrder(root):\n    if not root: return []\n    result, queue = [], deque([root])\n    while queue:\n        level = []\n        for _ in range(len(queue)):\n            node = queue.popleft()\n            level.append(node.val)\n            if node.left: queue.append(node.left)\n            if node.right: queue.append(node.right)\n        result.append(level)\n    return result`,
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    status: "attempted",
    tags: ["tree", "bfs"],
  },
  {
    id: 11,
    title: "Number of Islands",
    slug: "number-of-islands",
    difficulty: "Medium",
    topics: ["Array", "DFS", "BFS", "Union Find", "Matrix"],
    companies: ["Amazon", "Google", "Facebook", "Bloomberg", "Microsoft"],
    acceptance: 57.4,
    frequency: 85,
    description: `Given an \`m x n\` 2D binary grid \`grid\` which represents a map of \`'1'\`s (land) and \`'0'\`s (water), return *the number of islands*.

An **island** is surrounded by water and is formed by connecting adjacent lands horizontally or vertically. You may assume all four edges of the grid are all surrounded by water.`,
    examples: [
      { input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', output: "1" },
      { input: 'grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', output: "3" }
    ],
    constraints: ["m == grid.length", "n == grid[i].length", "1 ≤ m, n ≤ 300"],
    hints: ["Use DFS to mark visited land cells.", "Count the number of DFS calls from unvisited land."],
    starterCode: {
      python: `def numIslands(grid: list[list[str]]) -> int:\n    pass`,
      javascript: `function numIslands(grid) {\n    // Your solution here\n};`,
      typescript: `function numIslands(grid: string[][]): number {\n    // Your solution here\n};`,
      java: `class Solution {\n    public int numIslands(char[][] grid) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    int numIslands(vector<vector<char>>& grid) {\n        // Your solution here\n    }\n};`,
      c: `int numIslands(char** grid, int gridSize, int* gridColSize) {
    // Your solution here
    return 0;
}`,
      go: `func numIslands(grid [][]byte) int {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn num_islands(grid: Vec<Vec<char>>) -> i32 {\n        // Your solution here\n    }\n}`
    },
    solution: `def numIslands(grid):\n    count = 0\n    def dfs(i, j):\n        if i<0 or i>=len(grid) or j<0 or j>=len(grid[0]) or grid[i][j]!='1': return\n        grid[i][j] = '0'\n        dfs(i+1,j); dfs(i-1,j); dfs(i,j+1); dfs(i,j-1)\n    for i in range(len(grid)):\n        for j in range(len(grid[0])):\n            if grid[i][j] == '1':\n                dfs(i, j); count += 1\n    return count`,
    timeComplexity: "O(m×n)",
    spaceComplexity: "O(m×n)",
    status: "unsolved",
    tags: ["dfs", "bfs", "graph", "matrix"],
  },
  {
    id: 12,
    title: "Coin Change",
    slug: "coin-change",
    difficulty: "Medium",
    topics: ["Array", "Dynamic Programming", "BFS"],
    companies: ["Amazon", "Google", "Uber", "Apple"],
    acceptance: 43.2,
    frequency: 77,
    description: `You are given an integer array \`coins\` representing coins of different denominations and an integer \`amount\` representing a total amount of money.

Return *the fewest number of coins that you need to make up that amount*. If that amount of money cannot be made up by any combination of the coins, return \`-1\`.`,
    examples: [
      { input: "coins = [1,5,11,25], amount = 41", output: "3", explanation: "25 + 11 + 5 = 41" },
      { input: "coins = [2], amount = 3", output: "-1" }
    ],
    constraints: ["1 ≤ coins.length ≤ 12", "1 ≤ coins[i] ≤ 2³¹ - 1", "0 ≤ amount ≤ 10⁴"],
    hints: ["Use bottom-up DP.", "dp[i] = min coins to make amount i."],
    starterCode: {
      python: `def coinChange(coins: list[int], amount: int) -> int:\n    pass`,
      javascript: `function coinChange(coins, amount) {\n    // Your solution here\n};`,
      typescript: `function coinChange(coins: number[], amount: number): number {\n    // Your solution here\n};`,
      java: `class Solution {\n    public int coinChange(int[] coins, int amount) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        // Your solution here\n    }\n};`,
      c: `int coinChange(int* coins, int coinsSize, int amount) {
    // Your solution here
    return 0;
}`,
      go: `func coinChange(coins []int, amount int) int {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {\n        // Your solution here\n    }\n}`
    },
    solution: `def coinChange(coins, amount):\n    dp = [float('inf')] * (amount + 1)\n    dp[0] = 0\n    for coin in coins:\n        for i in range(coin, amount + 1):\n            dp[i] = min(dp[i], dp[i-coin] + 1)\n    return dp[amount] if dp[amount] != float('inf') else -1`,
    timeComplexity: "O(S×n)",
    spaceComplexity: "O(S)",
    status: "unsolved",
    tags: ["dp", "bfs"],
  },
  {
    id: 13,
    title: "Word Search",
    slug: "word-search",
    difficulty: "Medium",
    topics: ["Array", "Backtracking", "Matrix"],
    companies: ["Amazon", "Microsoft", "Facebook", "Snapchat"],
    acceptance: 40.5,
    frequency: 73,
    description: `Given an \`m x n\` grid of characters \`board\` and a string \`word\`, return \`true\` if \`word\` exists in the grid.

The word can be constructed from letters of sequentially adjacent cells, where adjacent cells are horizontally or vertically neighboring. The same letter cell may not be used more than once.`,
    examples: [
      { input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"', output: "true" },
      { input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "SEE"', output: "true" }
    ],
    constraints: ["m == board.length", "n = board[i].length", "1 ≤ m, n ≤ 6"],
    hints: ["Use DFS backtracking.", "Mark visited cells temporarily."],
    starterCode: {
      python: `def exist(board: list[list[str]], word: str) -> bool:\n    pass`,
      javascript: `function exist(board, word) {\n    // Your solution here\n};`,
      typescript: `function exist(board: string[][], word: string): boolean {\n    // Your solution here\n};`,
      java: `class Solution {\n    public boolean exist(char[][] board, String word) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool exist(vector<vector<char>>& board, string word) {\n        // Your solution here\n    }\n};`,
      c: `#include <stdbool.h>

bool exist(char** board, int boardSize, int* boardColSize, char* word) {
    // Your solution here
    return false;
}`,
      go: `func exist(board [][]byte, word string) bool {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn exist(board: Vec<Vec<char>>, word: String) -> bool {\n        // Your solution here\n    }\n}`
    },
    solution: `def exist(board, word):\n    rows, cols = len(board), len(board[0])\n    def dfs(r, c, idx):\n        if idx == len(word): return True\n        if r<0 or c<0 or r>=rows or c>=cols or board[r][c] != word[idx]: return False\n        temp, board[r][c] = board[r][c], '#'\n        found = dfs(r+1,c,idx+1) or dfs(r-1,c,idx+1) or dfs(r,c+1,idx+1) or dfs(r,c-1,idx+1)\n        board[r][c] = temp\n        return found\n    return any(dfs(r,c,0) for r in range(rows) for c in range(cols))`,
    timeComplexity: "O(m×n×4^L)",
    spaceComplexity: "O(L)",
    status: "unsolved",
    tags: ["backtracking", "dfs", "matrix"],
  },
  {
    id: 14,
    title: "LRU Cache",
    slug: "lru-cache",
    difficulty: "Medium",
    topics: ["Hash Table", "Linked List", "Design", "Doubly-Linked List"],
    companies: ["Amazon", "Google", "Microsoft", "Uber", "Apple"],
    acceptance: 41.8,
    frequency: 84,
    description: `Design a data structure that follows the constraints of a **Least Recently Used (LRU) cache**.

Implement the \`LRUCache\` class:
- \`LRUCache(int capacity)\` Initialize the LRU cache with **positive** size \`capacity\`.
- \`int get(int key)\` Return the value of the \`key\` if the key exists, otherwise return \`-1\`.
- \`void put(int key, int value)\` Update the value of the \`key\` if the key exists. Otherwise, add the key-value pair to the cache. If the number of keys exceeds the \`capacity\` from this operation, **evict** the least recently used key.`,
    examples: [
      { input: '["LRUCache","put","put","get","put","get","put","get","get","get"]\n[[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]', output: "[null,null,null,1,null,-1,null,-1,3,4]" }
    ],
    constraints: ["1 ≤ capacity ≤ 3000", "0 ≤ key ≤ 10⁴"],
    hints: ["Use an OrderedDict or a combination of HashMap and Doubly Linked List.", "Move accessed elements to front."],
    starterCode: {
      python: `from collections import OrderedDict\nclass LRUCache:\n    def __init__(self, capacity: int):\n        pass\n    def get(self, key: int) -> int:\n        pass\n    def put(self, key: int, value: int) -> None:\n        pass`,
      javascript: `class LRUCache {\n    constructor(capacity) {\n        // Your solution here\n    }\n    get(key) {}\n    put(key, value) {}\n}`,
      typescript: `class LRUCache {\n    constructor(capacity: number) {}\n    get(key: number): number { return -1; }\n    put(key: number, value: number): void {}\n}`,
      java: `class LRUCache {\n    public LRUCache(int capacity) {}\n    public int get(int key) { return -1; }\n    public void put(int key, int value) {}\n}`,
      cpp: `class LRUCache {\npublic:\n    LRUCache(int capacity) {}\n    int get(int key) { return -1; }\n    void put(int key, int value) {}\n};`,
      c: `typedef struct {
    // Your fields here
    int capacity;
} LRUCache;

LRUCache* lRUCacheCreate(int capacity) {
    // Your solution here
    return NULL;
}

int lRUCacheGet(LRUCache* obj, int key) {
    // Your solution here
    return -1;
}

void lRUCachePut(LRUCache* obj, int key, int value) {
    // Your solution here
}

void lRUCacheFree(LRUCache* obj) {
    // Free memory here
}`,
      go: `type LRUCache struct{}\nfunc Constructor(capacity int) LRUCache { return LRUCache{} }\nfunc (c *LRUCache) Get(key int) int { return -1 }\nfunc (c *LRUCache) Put(key int, value int) {}`,
      rust: `struct LRUCache{}\nimpl LRUCache {\n    fn new(capacity: i32) -> Self { LRUCache{} }\n    fn get(&mut self, key: i32) -> i32 { -1 }\n    fn put(&mut self, key: i32, value: i32) {}\n}`
    },
    solution: `class LRUCache:\n    def __init__(self, capacity):\n        self.cap = capacity\n        self.cache = OrderedDict()\n    def get(self, key):\n        if key not in self.cache: return -1\n        self.cache.move_to_end(key)\n        return self.cache[key]\n    def put(self, key, value):\n        if key in self.cache: self.cache.move_to_end(key)\n        self.cache[key] = value\n        if len(self.cache) > self.cap:\n            self.cache.popitem(last=False)`,
    timeComplexity: "O(1) for both get and put",
    spaceComplexity: "O(capacity)",
    status: "unsolved",
    isPremium: false,
    tags: ["design", "hash-table", "linked-list"],
  },
  {
    id: 15,
    title: "Trapping Rain Water",
    slug: "trapping-rain-water",
    difficulty: "Hard",
    topics: ["Array", "Two Pointers", "Dynamic Programming", "Stack", "Monotonic Stack"],
    companies: ["Amazon", "Google", "Facebook", "Uber", "Apple", "Microsoft"],
    acceptance: 59.4,
    frequency: 90,
    description: `Given \`n\` non-negative integers representing an elevation map where the width of each bar is \`1\`, compute how much water it can trap after raining.`,
    examples: [
      { input: "height = [0,1,0,2,1,0,1,3,2,1,2,1]", output: "6", explanation: "The elevation map is represented by array [0,1,0,2,1,0,1,3,2,1,2,1]. In this case, 6 units of rain water are being trapped." },
      { input: "height = [4,2,0,3,2,5]", output: "9" }
    ],
    constraints: ["n == height.length", "1 ≤ n ≤ 2 × 10⁴", "0 ≤ height[i] ≤ 10⁵"],
    hints: ["Use two pointers from both ends.", "Water trapped = min(max_left, max_right) - height[i]"],
    starterCode: {
      python: `def trap(height: list[int]) -> int:\n    pass`,
      javascript: `function trap(height) {\n    // Your solution here\n};`,
      typescript: `function trap(height: number[]): number {\n    // Your solution here\n};`,
      java: `class Solution {\n    public int trap(int[] height) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    int trap(vector<int>& height) {\n        // Your solution here\n    }\n};`,
      c: `int trap(int* height, int heightSize) {
    // Your solution here
    return 0;
}`,
      go: `func trap(height []int) int {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn trap(height: Vec<i32>) -> i32 {\n        // Your solution here\n    }\n}`
    },
    solution: `def trap(height):\n    l, r = 0, len(height) - 1\n    max_l = max_r = water = 0\n    while l < r:\n        if height[l] < height[r]:\n            if height[l] >= max_l: max_l = height[l]\n            else: water += max_l - height[l]\n            l += 1\n        else:\n            if height[r] >= max_r: max_r = height[r]\n            else: water += max_r - height[r]\n            r -= 1\n    return water`,
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    status: "unsolved",
    tags: ["two-pointers", "dp", "stack"],
  },
  {
    id: 16,
    title: "Course Schedule",
    slug: "course-schedule",
    difficulty: "Medium",
    topics: ["Depth-First Search", "Breadth-First Search", "Graph", "Topological Sort"],
    companies: ["Amazon", "Google", "Uber", "Doordash"],
    acceptance: 45.6,
    frequency: 78,
    description: `There are a total of \`numCourses\` courses you have to take, labeled from \`0\` to \`numCourses - 1\`. You are given an array \`prerequisites\` where \`prerequisites[i] = [ai, bi]\` indicates that you **must** take course \`bi\` first if you want to take course \`ai\`.

Return \`true\` if you can finish all courses. Otherwise, return \`false\`.`,
    examples: [
      { input: "numCourses = 2, prerequisites = [[1,0]]", output: "true" },
      { input: "numCourses = 2, prerequisites = [[1,0],[0,1]]", output: "false" }
    ],
    constraints: ["1 ≤ numCourses ≤ 2000", "0 ≤ prerequisites.length ≤ 5000"],
    hints: ["Model as directed graph.", "Detect cycle using DFS."],
    starterCode: {
      python: `def canFinish(numCourses: int, prerequisites: list[list[int]]) -> bool:\n    pass`,
      javascript: `function canFinish(numCourses, prerequisites) {\n    // Your solution here\n};`,
      typescript: `function canFinish(numCourses: number, prerequisites: number[][]): boolean {\n    // Your solution here\n};`,
      java: `class Solution {\n    public boolean canFinish(int numCourses, int[][] prerequisites) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {\n        // Your solution here\n    }\n};`,
      c: `#include <stdbool.h>

bool canFinish(int numCourses, int** prerequisites, int prerequisitesSize, int* prerequisitesColSize) {
    // Your solution here
    return false;
}`,
      go: `func canFinish(numCourses int, prerequisites [][]int) bool {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn can_finish(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> bool {\n        // Your solution here\n    }\n}`
    },
    solution: `def canFinish(numCourses, prerequisites):\n    graph = [[] for _ in range(numCourses)]\n    for a, b in prerequisites: graph[b].append(a)\n    visited = [0] * numCourses\n    def dfs(node):\n        if visited[node] == 1: return False\n        if visited[node] == 2: return True\n        visited[node] = 1\n        for nei in graph[node]:\n            if not dfs(nei): return False\n        visited[node] = 2\n        return True\n    return all(dfs(i) for i in range(numCourses))`,
    timeComplexity: "O(V+E)",
    spaceComplexity: "O(V+E)",
    status: "unsolved",
    tags: ["graph", "topological-sort", "dfs"],
  },
  {
    id: 17,
    title: "Reverse Linked List",
    slug: "reverse-linked-list",
    difficulty: "Easy",
    topics: ["Linked List", "Recursion"],
    companies: ["Amazon", "Apple", "Microsoft", "Adobe"],
    acceptance: 73.9,
    frequency: 82,
    description: `Given the \`head\` of a singly linked list, reverse the list, and return *the reversed list*.`,
    examples: [
      { input: "head = [1,2,3,4,5]", output: "[5,4,3,2,1]" },
      { input: "head = [1,2]", output: "[2,1]" },
      { input: "head = []", output: "[]" }
    ],
    constraints: ["The number of nodes in the list is the range [0, 5000].", "-5000 ≤ Node.val ≤ 5000"],
    hints: ["Use three pointers: prev, current, next.", "Iteratively reverse pointers."],
    starterCode: {
      python: `def reverseList(head):\n    pass`,
      javascript: `function reverseList(head) {\n    // Your solution here\n};`,
      typescript: `function reverseList(head: ListNode | null): ListNode | null {\n    // Your solution here\n};`,
      java: `class Solution {\n    public ListNode reverseList(ListNode head) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        // Your solution here\n    }\n};`,
      c: `struct ListNode {
    int val;
    struct ListNode *next;
};

struct ListNode* reverseList(struct ListNode* head) {
    // Your solution here
    return NULL;
}`,
      go: `func reverseList(head *ListNode) *ListNode {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn reverse_list(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n        // Your solution here\n    }\n}`
    },
    solution: `def reverseList(head):\n    prev, curr = None, head\n    while curr:\n        next_node = curr.next\n        curr.next = prev\n        prev = curr\n        curr = next_node\n    return prev`,
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    status: "solved",
    tags: ["linked-list"],
  },
  {
    id: 18,
    title: "3Sum",
    slug: "3sum",
    difficulty: "Medium",
    topics: ["Array", "Two Pointers", "Sorting"],
    companies: ["Amazon", "Adobe", "Google", "Apple", "Microsoft"],
    acceptance: 32.8,
    frequency: 87,
    description: `Given an integer array nums, return all the triplets \`[nums[i], nums[j], nums[k]]\` such that \`i != j\`, \`i != k\`, and \`j != k\`, and \`nums[i] + nums[j] + nums[k] == 0\`.

Notice that the solution set must not contain duplicate triplets.`,
    examples: [
      { input: "nums = [-1,0,1,2,-1,-4]", output: "[[-1,-1,2],[-1,0,1]]" },
      { input: "nums = [0,1,1]", output: "[]" },
      { input: "nums = [0,0,0]", output: "[[0,0,0]]" }
    ],
    constraints: ["3 ≤ nums.length ≤ 3000", "-10⁵ ≤ nums[i] ≤ 10⁵"],
    hints: ["Sort the array first.", "Use two pointers for the inner loop."],
    starterCode: {
      python: `def threeSum(nums: list[int]) -> list[list[int]]:\n    pass`,
      javascript: `function threeSum(nums) {\n    // Your solution here\n};`,
      typescript: `function threeSum(nums: number[]): number[][] {\n    // Your solution here\n};`,
      java: `class Solution {\n    public List<List<Integer>> threeSum(int[] nums) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<vector<int>> threeSum(vector<int>& nums) {\n        // Your solution here\n    }\n};`,
      c: `/**
 * Return an array of arrays of size *returnSize.
 * The sizes of the arrays are returned as *returnColumnSizes.
 */
int** threeSum(int* nums, int numsSize, int* returnSize, int** returnColumnSizes) {
    // Your solution here
    *returnSize = 0;
    return NULL;
}`,
      go: `func threeSum(nums []int) [][]int {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn three_sum(nums: Vec<i32>) -> Vec<Vec<i32>> {\n        // Your solution here\n    }\n}`
    },
    solution: `def threeSum(nums):\n    nums.sort()\n    result = []\n    for i in range(len(nums) - 2):\n        if i > 0 and nums[i] == nums[i-1]: continue\n        l, r = i+1, len(nums)-1\n        while l < r:\n            s = nums[i]+nums[l]+nums[r]\n            if s == 0:\n                result.append([nums[i],nums[l],nums[r]])\n                while l<r and nums[l]==nums[l+1]: l+=1\n                while l<r and nums[r]==nums[r-1]: r-=1\n                l+=1; r-=1\n            elif s < 0: l+=1\n            else: r-=1\n    return result`,
    timeComplexity: "O(n²)",
    spaceComplexity: "O(n)",
    status: "attempted",
    tags: ["two-pointers", "sorting"],
  },
  {
    id: 19,
    title: "Serialize and Deserialize Binary Tree",
    slug: "serialize-and-deserialize-binary-tree",
    difficulty: "Hard",
    topics: ["String", "Tree", "BFS", "DFS", "Design", "Binary Tree"],
    companies: ["Facebook", "Amazon", "Google", "Microsoft"],
    acceptance: 55.1,
    frequency: 71,
    description: `Serialization is the process of converting a data structure or object into a sequence of bits so that it can be stored in a file or memory buffer, or transmitted across a network connection link to be reconstructed later in the same or another computer environment.

Design an algorithm to serialize and deserialize a binary tree. There is no restriction on how your serialization/deserialization algorithm should work. You just need to ensure that a binary tree can be serialized to a string and this string can be deserialized to the original tree structure.`,
    examples: [
      { input: "root = [1,2,3,null,null,4,5]", output: "[1,2,3,null,null,4,5]" }
    ],
    constraints: ["The number of nodes in the tree is in the range [0, 10⁴].", "-1000 ≤ Node.val ≤ 1000"],
    hints: ["Use BFS with level-order traversal.", "Use '#' for null nodes."],
    starterCode: {
      python: `class Codec:\n    def serialize(self, root) -> str:\n        pass\n    def deserialize(self, data: str):\n        pass`,
      javascript: `var serialize = function(root) {};\nvar deserialize = function(data) {};`,
      typescript: `function serialize(root: TreeNode | null): string { return ''; }\nfunction deserialize(data: string): TreeNode | null { return null; }`,
      java: `public class Codec {\n    public String serialize(TreeNode root) { return ""; }\n    public TreeNode deserialize(String data) { return null; }\n}`,
      cpp: `class Codec {\npublic:\n    string serialize(TreeNode* root) { return ""; }\n    TreeNode* deserialize(string data) { return nullptr; }\n};`,
      c: `struct TreeNode {
    int val;
    struct TreeNode *left;
    struct TreeNode *right;
};

char* serialize(struct TreeNode* root) {
    // Your solution here
    return "";
}

struct TreeNode* deserialize(char* data) {
    // Your solution here
    return NULL;
}`,
      go: `type Codec struct{}\nfunc Constructor() Codec { return Codec{} }\nfunc (c *Codec) serialize(root *TreeNode) string { return "" }\nfunc (c *Codec) deserialize(data string) *TreeNode { return nil }`,
      rust: `struct Codec;\nimpl Codec {\n    fn new() -> Self { Codec }\n    fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String { String::new() }\n    fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> { None }\n}`
    },
    solution: `from collections import deque\nclass Codec:\n    def serialize(self, root):\n        if not root: return ''\n        queue, res = deque([root]), []\n        while queue:\n            node = queue.popleft()\n            if node: res.append(str(node.val)); queue.append(node.left); queue.append(node.right)\n            else: res.append('#')\n        return ','.join(res)\n    def deserialize(self, data):\n        if not data: return None\n        nodes = deque(data.split(','))\n        root = TreeNode(int(nodes.popleft()))\n        queue = deque([root])\n        while queue:\n            node = queue.popleft()\n            for attr in ['left', 'right']:\n                val = nodes.popleft()\n                if val != '#':\n                    child = TreeNode(int(val))\n                    setattr(node, attr, child)\n                    queue.append(child)\n        return root`,
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    status: "unsolved",
    isPremium: true,
    tags: ["tree", "design", "bfs"],
  },
  {
    id: 20,
    title: "Jump Game",
    slug: "jump-game",
    difficulty: "Medium",
    topics: ["Array", "Dynamic Programming", "Greedy"],
    companies: ["Amazon", "Microsoft", "Adobe", "Apple"],
    acceptance: 38.5,
    frequency: 74,
    description: `You are given an integer array \`nums\`. You are initially positioned at the array's **first index**, and each element in the array represents your maximum jump length at that position.

Return \`true\` if you can reach the last index, or \`false\` otherwise.`,
    examples: [
      { input: "nums = [2,3,1,1,4]", output: "true", explanation: "Jump 1 step from index 0 to 1, then 3 steps to the last index." },
      { input: "nums = [3,2,1,0,4]", output: "false" }
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁴", "0 ≤ nums[i] ≤ 10⁵"],
    hints: ["Track the maximum reachable index.", "Greedy: update max reach as you iterate."],
    starterCode: {
      python: `def canJump(nums: list[int]) -> bool:\n    pass`,
      javascript: `function canJump(nums) {\n    // Your solution here\n};`,
      typescript: `function canJump(nums: number[]): boolean {\n    // Your solution here\n};`,
      java: `class Solution {\n    public boolean canJump(int[] nums) {\n        // Your solution here\n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool canJump(vector<int>& nums) {\n        // Your solution here\n    }\n};`,
      c: `#include <stdbool.h>

bool canJump(int* nums, int numsSize) {
    // Your solution here
    return false;
}`,
      go: `func canJump(nums []int) bool {\n    // Your solution here\n}`,
      rust: `impl Solution {\n    pub fn can_jump(nums: Vec<i32>) -> bool {\n        // Your solution here\n    }\n}`
    },
    solution: `def canJump(nums):\n    max_reach = 0\n    for i, jump in enumerate(nums):\n        if i > max_reach: return False\n        max_reach = max(max_reach, i + jump)\n    return True`,
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    status: "unsolved",
    tags: ["greedy", "dp"],
  },
];

// Generate more problems for the list (simplified versions)
export const generateMoreProblems = (): Problem[] => {
  const topics = [
    ["Array", "Two Pointers"], ["String", "Dynamic Programming"], ["Graph", "BFS"],
    ["Tree", "DFS"], ["Hash Table", "Greedy"], ["Heap", "Priority Queue"],
    ["Backtracking", "Recursion"], ["Binary Search", "Divide and Conquer"],
    ["Stack", "Monotonic Stack"], ["Sliding Window", "Array"]
  ];
  const difficulties: Difficulty[] = ["Easy", "Medium", "Hard"];
  const companies = [
    ["Google", "Amazon"], ["Meta", "Apple"], ["Microsoft", "Netflix"],
    ["Uber", "Lyft"], ["Twitter", "LinkedIn"], ["Airbnb", "Stripe"],
    ["Palantir", "Bloomberg"], ["Adobe", "Oracle"]
  ];
  const statuses: ProblemStatus[] = ["solved", "attempted", "unsolved"];
  const extraProblems: Problem[] = [];
  
  const titlePrefixes = [
    "Find", "Count", "Maximum", "Minimum", "Longest", "Shortest", "Check",
    "Validate", "Remove", "Insert", "Delete", "Search", "Sort", "Merge",
    "Split", "Rotate", "Reverse", "Flatten", "Compress", "Decode", "Encode"
  ];
  const titleSuffixes = [
    "in Array", "in Tree", "in Graph", "in String", "of Subarray",
    "of Substring", "Path", "Sum", "Product", "Distance", "Sequence",
    "Matrix", "Pattern", "Permutation", "Combination"
  ];
  
  for (let i = 21; i <= 520; i++) {
    const difficulty = difficulties[Math.floor(Math.random() * 3)];
    const topicSet = topics[Math.floor(Math.random() * topics.length)];
    const companySet = companies[Math.floor(Math.random() * companies.length)];
    const prefix = titlePrefixes[Math.floor(Math.random() * titlePrefixes.length)];
    const suffix = titleSuffixes[Math.floor(Math.random() * titleSuffixes.length)];
    
    extraProblems.push({
      id: i,
      title: `${prefix} ${suffix} ${i}`,
      slug: `problem-${i}`,
      difficulty,
      topics: topicSet,
      companies: companySet,
      acceptance: 20 + Math.random() * 60,
      frequency: 30 + Math.random() * 70,
      description: `Solve this ${difficulty.toLowerCase()} ${topicSet[0]} problem efficiently.`,
      examples: [{ input: "Example input", output: "Example output" }],
      constraints: ["1 ≤ n ≤ 10⁵"],
      hints: ["Think about using " + topicSet[0] + " approach."],
      starterCode: {
        python: `def solve(nums):\n    pass`,
        javascript: `function solve(nums) {}`,
        typescript: `function solve(nums: number[]): number { return 0; }`,
        java: `class Solution { public int solve(int[] nums) { return 0; } }`,
        cpp: `class Solution { public: int solve(vector<int>& nums) { return 0; } };`,
        c: `int solve(int* nums, int numsSize) {\n    return 0;\n}`,
        go: `func solve(nums []int) int { return 0 }`,
        rust: `impl Solution { pub fn solve(nums: Vec<i32>) -> i32 { 0 } }`
      },
      solution: `def solve(nums):\n    # Optimized solution\n    pass`,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      status: statuses[Math.floor(Math.random() * 3)],
      isPremium: Math.random() > 0.85,
      tags: topicSet.map(t => t.toLowerCase().replace(' ', '-')),
    });
  }
  
  return extraProblems;
};

export const allProblems = [...problems, ...generateMoreProblems()];
