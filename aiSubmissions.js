// js/data/aiSubmissions.js
// Pre-written AI-style code submissions (perfectly formatted, standard patterns)
const AI_SUBMISSIONS = {
  1: `def fizzbuzz(n):
    """
    Returns FizzBuzz sequence from 1 to n.
    Time Complexity: O(n)
    Space Complexity: O(n)
    """
    result = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            result.append("FizzBuzz")
        elif i % 3 == 0:
            result.append("Fizz")
        elif i % 5 == 0:
            result.append("Buzz")
        else:
            result.append(str(i))
    return " ".join(result)

print(fizzbuzz(15))`,

  2: `def is_palindrome(s: str) -> bool:
    """
    Checks if string is palindrome ignoring spaces and case.
    Uses two-pointer technique for O(n) time, O(1) space.
    """
    cleaned = ''.join(c.lower() for c in s if c.isalnum())
    left, right = 0, len(cleaned) - 1
    while left < right:
        if cleaned[left] != cleaned[right]:
            return False
        left += 1
        right -= 1
    return True`,

  3: `def two_sum(nums: list, target: int) -> list:
    """
    Returns indices of two numbers that sum to target.
    Uses hash map for O(n) time complexity.
    """
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`,

  4: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def reverse_linked_list(head: ListNode) -> ListNode:
    """
    Reverses a singly linked list iteratively.
    Time: O(n), Space: O(1)
    """
    prev = None
    current = head
    while current:
        next_node = current.next
        current.next = prev
        prev = current
        current = next_node
    return prev`,

  5: `def fibonacci(n: int) -> int:
    """
    Returns Nth Fibonacci number using dynamic programming.
    Time: O(n), Space: O(1) - optimized from naive recursion
    """
    if n <= 1:
        return n
    prev, curr = 0, 1
    for _ in range(2, n + 1):
        prev, curr = curr, prev + curr
    return curr

print(fibonacci(10))  # Output: 55`,

  6: `def max_subarray(nums: list) -> int:
    """
    Kadane's Algorithm for maximum subarray sum.
    Time: O(n), Space: O(1)
    """
    max_sum = current_sum = nums[0]
    for num in nums[1:]:
        current_sum = max(num, current_sum + num)
        max_sum = max(max_sum, current_sum)
    return max_sum`,

  7: `def is_valid(s: str) -> bool:
    """
    Validates bracket matching using a stack.
    Time: O(n), Space: O(n)
    """
    stack = []
    mapping = {')': '(', '}': '{', ']': '['}
    for char in s:
        if char in mapping:
            top = stack.pop() if stack else '#'
            if mapping[char] != top:
                return False
        else:
            stack.append(char)
    return not stack`,

  8: `def binary_search(nums: list, target: int) -> int:
    """
    Binary search implementation.
    Time: O(log n), Space: O(1)
    """
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`,

  9: `def num_islands(grid: list) -> int:
    """
    Count islands using DFS traversal.
    Time: O(m*n), Space: O(m*n)
    """
    if not grid:
        return 0
    count = 0
    def dfs(r, c):
        if r < 0 or r >= len(grid) or c < 0 or c >= len(grid[0]):
            return
        if grid[r][c] != '1':
            return
        grid[r][c] = '0'
        dfs(r+1, c); dfs(r-1, c)
        dfs(r, c+1); dfs(r, c-1)
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == '1':
                dfs(r, c)
                count += 1
    return count`,

  10: `def int_to_roman(num: int) -> str:
    """
    Convert integer to Roman numeral representation.
    Uses greedy approach with value-symbol mapping.
    """
    val_sym = [
        (1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'),
        (100, 'C'),  (90, 'XC'), (50, 'L'),  (40, 'XL'),
        (10, 'X'),   (9, 'IX'),  (5, 'V'),   (4, 'IV'), (1, 'I')
    ]
    result = ''
    for val, sym in val_sym:
        while num >= val:
            result += sym
            num -= val
    return result`
};

function getAISubmission(challengeId) {
  return AI_SUBMISSIONS[challengeId] || AI_SUBMISSIONS[1];
}
