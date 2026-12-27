/**
 * Complete 8-module Python Certification Course data (Beginner to OOPs)
 * derived from the 8 uploaded lecture notes, rebranded for Xenosis IT Solutions
 * with all "Let's Practice" problems separated into their own dedicated lab section.
 */

export const FREE_PYTHON_CERT_COURSE_ID = 'free-python-certification';

export interface CodeBlockExample {
  label?: string;
  code: string;
  output?: string;
}

export interface NotesTable {
  headers: string[];
  rows: string[][];
}

export interface NotesSection {
  heading: string;
  intro?: string;
  bullets?: string[];
  subSections?: Array<{
    subheading: string;
    text?: string;
    code?: string;
    output?: string;
    table?: NotesTable;
  }>;
  table?: NotesTable;
  diagramBoxes?: string[];
  codeBlocks?: CodeBlockExample[];
  notes?: string[];
  /** Optional explicit page break before this section inside the generated Xenosis PDF */
  pageBreakBefore?: boolean;
}

export interface PythonModuleDefinition {
  id: string;
  order: number;
  lectureNumber: number;
  title: string;
  subtitle: string;
  level: 'Beginner' | 'Intermediate' | 'Core OOP';
  pdfFileName: string;
  pdfPath: string;
  originalPageCount: number;
  summary: string;
  keyTopics: string[];
  sections: NotesSection[];
  markdownContent: string;
}

export interface PracticeProblem {
  id: string;
  moduleOrder: number;
  moduleId: string;
  moduleTitle: string;
  category: string;
  codeLabel: string;
  question: string;
  hint: string;
  solution: string;
  output: string;
  explanation?: string;
}

export interface PythonFaqItem {
  question: string;
  answer: string;
}

export const PYTHON_COURSE_META = {
  id: FREE_PYTHON_CERT_COURSE_ID,
  title: 'Python Certification Course: Beginner to OOPs',
  shortTitle: 'Python Certification Course',
  subtitle:
    'Master Python from fundamentals, strings, collections, loops, functions, and file handling to Object-Oriented Programming with 8 Xenosis-branded PDF notes and 28 separate hands-on practice exercises.',
  price: 999,
  offerPrice: 0,
  totalModules: 8,
  totalPracticeProblems: 28,
  estimatedLabel: 'Self-Paced · 8 Modules',
  level: 'Beginner to OOPs',
} as const;

export const PYTHON_MODULES: PythonModuleDefinition[] = [
  {
    id: 'module-1',
    order: 1,
    lectureNumber: 1,
    title: 'Python Basics',
    subtitle: 'Variables, Data Types, Operators, Type Casting & Input',
    level: 'Beginner',
    pdfFileName: 'xenosis-python-module-1.pdf',
    pdfPath: '/assets/python-notes/xenosis-python-module-1.pdf',
    originalPageCount: 12,
    summary:
      'Start from zero: learn how interpreters execute Python, write your first program, understand variables, identifiers, data types, keywords, operators, type conversion/casting, and user input.',
    keyTopics: [
      'Compiler vs Interpreter',
      'Variables & Identifiers',
      'Core Data Types & Keywords',
      'Operators (Arithmetic, Relational, Assignment, Logical)',
      'Type Conversion vs Casting',
      'User Input with input()',
    ],
    sections: [
      {
        heading: '1. Programming',
        intro:
          'Programming is the process of giving a computer a set of instructions to perform a task. We write these instructions in a programming language such as Python. A computer only understands machine code (0s and 1s), so a translator converts our code into machine code:',
        bullets: [
          'Compiler: translates the whole program at once, then runs it.',
          'Interpreter: translates and runs the program line by line. Python uses an interpreter.',
        ],
        diagramBoxes: ['Your Code', 'Translator (Compiler / Interpreter)', 'Machine Code'],
      },
      {
        heading: '2. What is Python?',
        bullets: [
          'Simple and easy to learn: its syntax reads almost like English.',
          'Free and open source.',
          'High-level language: you do not manage memory or hardware details yourself.',
          'Developed by Guido van Rossum.',
          'Portable: the same program runs on Windows, macOS, and Linux.',
        ],
      },
      {
        heading: '3. Our First Program',
        intro: 'The print() function displays output on the screen. Text must be written inside quotes. Separate multiple values with commas.',
        codeBlocks: [
          {
            code: 'print("Hello World")',
            output: 'Hello World',
          },
          {
            code: 'print("Python", "is", "fun")\nprint(10 + 5)',
            output: 'Python is fun\n15',
          },
        ],
        pageBreakBefore: false,
      },
      {
        heading: '4. Python Character Set',
        intro: 'These are the characters Python recognises:',
        bullets: [
          'Letters: A to Z, a to z',
          'Digits: 0 to 9',
          'Special symbols: + - * / % = ( ) [ ] { } # : , . etc.',
          'Whitespaces: blank space, tab, carriage return, newline, formfeed',
          'Other characters: Python can process all ASCII and Unicode characters as part of data or literals.',
        ],
      },
      {
        heading: '5. Variables',
        intro: 'A variable is a name given to a memory location in a program. It stores a value we can use later.',
        codeBlocks: [
          {
            code: 'name = "Aarav"\nage = 23\nprice = 25.99\n\nprint(name)\nprint(age)\nprint(price)',
            output: 'Aarav\n23\n25.99',
          },
          {
            label: 'Updating a variable value',
            code: 'age = 23\nage = 24       # value updated\nprint(age)',
            output: '24',
          },
        ],
        bullets: [
          'The = symbol assigns the value on the right to the name on the left.',
          'Each value is stored in memory; the variable name points to that memory location.',
          'The value of a variable can change later in the program.',
        ],
      },
      {
        heading: '6. Rules for Identifiers',
        intro: 'An identifier is the name given to a variable, function, etc.',
        bullets: [
          'Can contain uppercase letters, lowercase letters, digits, and underscore (_).',
          'Cannot start with a digit: variable1 is valid, 1variable is not.',
          'Cannot contain special symbols like ! # @ % $ or spaces.',
          'Can be of any length.',
          'Cannot be a keyword (such as if or for).',
          'Case-sensitive: age and Age are different.',
        ],
        codeBlocks: [
          {
            code: 'myVariable = 10            # Valid\nvariable_1 = 20            # Valid\nvariable_for_print = 30    # Valid\n\n# 1variable = 10           # Invalid: starts with a digit\n# my-var = 10              # Invalid: special symbol\n# my var = 10              # Invalid: contains a space',
          },
        ],
      },
      {
        heading: '7. Data Types',
        intro: 'Every value in Python has a type. Use type() to inspect the data type of any value.',
        table: {
          headers: ['Type', 'Meaning', 'Example'],
          rows: [
            ['int', 'Integer: whole number', 'age = 23'],
            ['float', 'Decimal number', 'pi = 3.14'],
            ['str', 'String: text in quotes', 'name = "Aarav"'],
            ['bool', 'Boolean: True or False', 'is_adult = True'],
            ['NoneType', 'None: no value', 'result = None'],
          ],
        },
        codeBlocks: [
          {
            code: 'age = 23\npi = 3.14\ncomplex_num = 2 + 3j\nA = True\nname = "Aarav"\nx = None\n\nprint(type(age))\nprint(type(pi))\nprint(type(complex_num))\nprint(type(A))\nprint(type(name))\nprint(type(x))',
            output: "<class 'int'>\n<class 'float'>\n<class 'complex'>\n<class 'bool'>\n<class 'str'>\n<class 'NoneType'>",
          },
        ],
      },
      {
        heading: '8. Keywords',
        intro: 'Keywords are reserved words in Python. They have a special meaning and cannot be used as variable names.',
        table: {
          headers: ['Keywords', '', '', '', ''],
          rows: [
            ['and', 'as', 'assert', 'break', 'class'],
            ['continue', 'def', 'del', 'elif', 'else'],
            ['except', 'finally', 'for', 'from', 'global'],
            ['if', 'import', 'in', 'is', 'lambda'],
            ['nonlocal', 'not', 'or', 'pass', 'raise'],
            ['return', 'try', 'while', 'with', 'yield'],
            ['True', 'False', 'None', '', ''],
          ],
        },
        notes: ['Note: True, False, and None start with a capital letter; all other keywords are lowercase.'],
      },
      {
        heading: '9. Print Sum',
        intro: 'Store two numbers in variables, add them, and print the result:',
        codeBlocks: [
          {
            code: 'a = 5\nb = 10\nsum_val = a + b\nprint("Sum is", sum_val)',
            output: 'Sum is 15',
          },
        ],
      },
      {
        heading: '10. Comments',
        intro: 'Comments are notes inside a program. Python ignores them when running the code.',
        codeBlocks: [
          {
            label: 'Single-line comment (begins with #)',
            code: '# This is a single-line comment\nprint("Hello")   # comment after code',
            output: 'Hello',
          },
          {
            label: 'Multi-line comment (triple quotes)',
            code: '"""\nThis is a\nmulti-line comment\n"""\nprint("Comments make code easy to understand")',
            output: 'Comments make code easy to understand',
          },
        ],
      },
      {
        heading: '11. Types of Operators',
        intro: 'An operator is a symbol that performs an operation on values (called operands).',
        subSections: [
          {
            subheading: 'a) Arithmetic Operators: +  -  *  /  %  **',
            code: 'a, b = 10, 3\n\nprint(a + b)    # addition\nprint(a - b)    # subtraction\nprint(a * b)    # multiplication\nprint(a / b)    # division (always gives float)\nprint(a % b)    # remainder\nprint(a ** b)   # power: 10 to the power 3',
            output: '13\n7\n30\n3.3333333333333335\n1\n1000',
          },
          {
            subheading: 'b) Relational / Comparison Operators: ==  !=  >  <  >=  <=',
            text: 'Relational operators compare two values and always return True or False.',
            code: 'a, b = 10, 3\n\nprint(a == b)\nprint(a != b)\nprint(a > b)\nprint(a < b)\nprint(a >= b)\nprint(a <= b)',
            output: 'False\nTrue\nTrue\nFalse\nTrue\nFalse',
          },
          {
            subheading: 'c) Assignment Operators: =  +=  -=  *=  /=  %=  **=',
            text: 'Shortcuts that update a variable in place.',
            code: 'num = 10\nnum += 5    # num = num + 5\nprint(num)\nnum *= 2    # num = num * 2\nprint(num)\nnum -= 10   # num = num - 10\nprint(num)\nnum **= 2   # num = num ** 2\nprint(num)',
            output: '15\n30\n20\n400',
          },
          {
            subheading: 'd) Logical Operators: not  and  or',
            text: 'Used to combine boolean conditions.',
            table: {
              headers: ['Operator', 'Result'],
              rows: [
                ['and', 'True only if both conditions are True'],
                ['or', 'True if at least one condition is True'],
                ['not', 'Reverses the result'],
              ],
            },
            code: 'a, b = True, False\n\nprint(a and b)\nprint(a or b)\nprint(not a)\nprint((5 > 3) and (2 > 1))',
            output: 'False\nTrue\nFalse\nTrue',
          },
        ],
      },
      {
        heading: '12. Type Conversion (Implicit)',
        intro: 'Python automatically converts one type to another when it is safe to do so.',
        codeBlocks: [
          {
            code: 'a, b = 1, 2.0\nsum_val = a + b   # int is converted to float\nprint(sum_val)',
            output: '3.0',
          },
          {
            label: 'Python cannot automatically add a number and a string',
            code: 'a, b = 1, "2"\nsum_val = a + b   # Error!',
            output: "TypeError: unsupported operand type(s) for +: 'int' and 'str'",
          },
        ],
      },
      {
        heading: '13. Type Casting (Explicit)',
        intro: 'Type casting means manually converting a value from one type to another.',
        codeBlocks: [
          {
            code: 'a, b = 1, "2"\nc = int(b)        # "2" becomes 2\nsum_val = a + c\nprint(sum_val)',
            output: '3',
          },
        ],
        table: {
          headers: ['Function', 'Description'],
          rows: [
            ['int(y)', 'Converts y to an integer'],
            ['float(y)', 'Converts y to a floating-point number'],
            ['str(y)', 'Converts y to a string'],
            ['bool(y)', 'Converts y to True or False'],
            ['complex(real, imag)', 'Creates a complex number'],
            ['list(y)', 'Converts y to a list'],
            ['tuple(y)', 'Converts y to a tuple'],
            ['set(y)', 'Converts y to a set'],
            ['dict(y)', 'Creates a dictionary from (key, value) pairs'],
            ['ord(y)', 'Converts a character to its integer Unicode value'],
            ['hex(y)', 'Converts an integer to a hexadecimal string'],
            ['oct(y)', 'Converts an integer to an octal string'],
          ],
        },
        notes: ['The value must be suitable for conversion: int("hello") raises a ValueError.'],
      },
      {
        heading: '13b. Type Casting Examples',
        codeBlocks: [
          {
            code: 'print(int("25"))\nprint(float(5))\nprint(str(100))\nprint(ord("A"))\nprint(hex(255))\nprint(oct(8))',
            output: '25\n5.0\n100\n65\n0xff\n0o10',
          },
        ],
      },
      {
        heading: '14. Input in Python',
        intro: 'The input() function accepts values from the user via the keyboard. Important: the result of input() is always a string.',
        subSections: [
          {
            subheading: 'a) input(): string',
            code: 'name = input("Enter your name: ")\nprint("Hello,", name)\nprint(type(name))',
            output: "Enter your name: Aman\nHello, Aman\n<class 'str'>",
          },
          {
            subheading: 'b) int(input()): integer',
            code: 'age = int(input("Enter your age: "))\nprint("Next year you will be", age + 1)',
            output: 'Enter your age: 18\nNext year you will be 19',
          },
          {
            subheading: 'c) float(input()): decimal number',
            code: 'price = float(input("Enter the price: "))\nprint("Price with 10% tax:", price * 1.1)',
            output: 'Enter the price: 50\nPrice with 10% tax: 55.00000000000001',
          },
        ],
        notes: ['Tip: small decimal rounding artifacts are normal with binary floats. Use round(value, 2) to display 2 decimal places.'],
      },
    ],
    markdownContent: '',
  },
  {
    id: 'module-2',
    order: 2,
    lectureNumber: 2,
    title: 'Strings & Conditional Statements',
    subtitle: 'String Operations, Slicing, Methods & if-elif-else Logic',
    level: 'Beginner',
    pdfFileName: 'xenosis-python-module-2.pdf',
    pdfPath: '/assets/python-notes/xenosis-python-module-2.pdf',
    originalPageCount: 8,
    summary:
      'Work confidently with text data in Python: indexing, immutability, slicing, negative indices, built-in string methods, and decision making with if-elif-else statements.',
    keyTopics: [
      'String Creation & Concatenation',
      'Length & Zero-based Indexing',
      'String Immutability',
      'Positive & Negative Slicing',
      'Built-in String Methods',
      'if-elif-else Conditional Statements',
    ],
    sections: [
      {
        heading: '1. What is a String?',
        intro: 'A string is a data type that stores a sequence of characters. Strings are written inside single, double, or triple quotes.',
        codeBlocks: [
          {
            code: 'str1 = "Xenosis IT Solutions"\nstr2 = \'Python\'\nstr3 = """This is a\nmulti-line string"""\n\nprint(str1)\nprint(str2)\nprint(str3)',
            output: 'Xenosis IT Solutions\nPython\nThis is a\nmulti-line string',
          },
        ],
      },
      {
        heading: '2. Basic Operations',
        subSections: [
          {
            subheading: 'a) Concatenation (+)',
            text: 'Joining two strings together with the + operator:',
            code: 'first = "hello"\nsecond = "world"\n\nprint(first + second)\nprint(first + " " + second)',
            output: 'helloworld\nhello world',
          },
          {
            subheading: 'b) Length of a String: len()',
            text: 'len() returns the total number of characters in a string (spaces count too):',
            code: 'name = "Xenosis Tech"\nprint(len(name))',
            output: '12',
          },
        ],
      },
      {
        heading: '3. Indexing',
        intro: 'Each character in a string has a position called its index. Indexing starts from 0. Strings are immutable: you cannot change a character using its index.',
        pageBreakBefore: true,
        table: {
          headers: ['X', 'e', 'n', 'o', 's', 'i', 's', '_', 'T', 'e', 'c', 'h'],
          rows: [['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11']],
        },
        codeBlocks: [
          {
            code: 's = "Xenosis_Tech"\nprint(s[0])\nprint(s[1])\nprint(s[8])',
            output: 'X\ne\nT',
          },
          {
            label: 'Strings are immutable',
            code: 's = "Xenosis_Tech"\ns[0] = "B"   # Error!',
            output: "TypeError: 'str' object does not support item assignment",
          },
        ],
      },
      {
        heading: '4. Slicing & Negative Index',
        intro: 'Slicing extracts a substring using string[starting_idx : ending_idx]. The ending index is NOT included.',
        pageBreakBefore: true,
        codeBlocks: [
          {
            code: 's = "XenosisTech"\n\nprint(s[1:4])   # characters at index 1, 2, 3\nprint(s[:4])    # same as s[0:4]\nprint(s[7:])    # same as s[7:len(s)]',
            output: 'eno\nXeno\nTech',
          },
        ],
        bullets: [
          'If the starting index is left out, slicing starts from 0.',
          'If the ending index is left out, slicing goes until the end of the string.',
          'Negative indexes count backward from the end of the string (-1 is the last character).',
        ],
        table: {
          headers: ['A', 'p', 'p', 'l', 'e'],
          rows: [['-5', '-4', '-3', '-2', '-1']],
        },
        subSections: [
          {
            subheading: 'Negative Slicing Example',
            code: 's = "Apple"\nprint(s[-1])\nprint(s[-3:-1])   # index -3 and -2\nprint(s[-3:])',
            output: 'e\npl\nple',
          },
        ],
      },
      {
        heading: '5. String Functions (Methods)',
        intro: 'Strings provide built-in methods called with a dot. They return a new string — the original string does not change.',
        pageBreakBefore: true,
        table: {
          headers: ['Function', 'What it does'],
          rows: [
            ['s.endswith("er.")', 'Returns True if the string ends with the given substring'],
            ['s.capitalize()', 'Capitalizes the first character'],
            ['s.replace(old, new)', 'Replaces all occurrences of old with new'],
            ['s.find(word)', 'Returns the index of the first occurrence (or -1 if not found)'],
            ['s.count("am")', 'Counts how many times the substring occurs'],
          ],
        },
        codeBlocks: [
          {
            code: 's = "i am a coder."\n\nprint(s.endswith("er."))\nprint(s.capitalize())\nprint(s.replace("coder", "student"))\nprint(s.find("a"))\nprint(s.count("am"))',
            output: 'True\nI am a coder.\ni am a student.\n2\n1',
          },
        ],
      },
      {
        heading: '6. Conditional Statements: if-elif-else',
        intro: 'Conditional statements let a program make decisions and run different code blocks depending on whether a condition evaluates to True or False.',
        pageBreakBefore: true,
        codeBlocks: [
          {
            label: 'General syntax',
            code: 'if condition1:\n    statement1   # runs if condition1 is True\nelif condition2:\n    statement2   # runs if condition2 is True\nelse:\n    statementN   # runs if none of the above are True',
          },
          {
            label: 'Traffic light example',
            code: 'light = "yellow"\n\nif light == "red":\n    print("Stop")\nelif light == "yellow":\n    print("Look")\nelif light == "green":\n    print("Go")\nelse:\n    print("Light is broken")',
            output: 'Look',
          },
        ],
        bullets: [
          'A colon (:) comes after every condition.',
          'Indentation (4 spaces) marks which statements belong to the block.',
          'Only the first True block runs; the rest are skipped.',
          'elif and else are optional; you can chain multiple elif blocks.',
        ],
      },
      {
        heading: '7. Example: Grade Students Based on Marks',
        table: {
          headers: ['Marks', 'Grade'],
          rows: [
            ['marks >= 90', 'A'],
            ['90 > marks >= 80', 'B'],
            ['80 > marks >= 70', 'C'],
            ['marks < 70', 'D'],
          ],
        },
        codeBlocks: [
          {
            code: 'marks = int(input("Enter marks: "))\n\nif marks >= 90:\n    grade = "A"\nelif marks >= 80:\n    grade = "B"\nelif marks >= 70:\n    grade = "C"\nelse:\n    grade = "D"\n\nprint("Grade:", grade)',
            output: 'Enter marks: 84\nGrade: B',
          },
        ],
        notes: [
          'We do not need to write marks < 90 in the second condition: if marks were 90 or more, the first block would already have run.',
        ],
      },
    ],
    markdownContent: '',
  },
  {
    id: 'module-3',
    order: 3,
    lectureNumber: 3,
    title: 'Lists & Tuples',
    subtitle: 'Mutable Lists, List Methods, Immutable Tuples & Comparison',
    level: 'Beginner',
    pdfFileName: 'xenosis-python-module-3.pdf',
    pdfPath: '/assets/python-notes/xenosis-python-module-3.pdf',
    originalPageCount: 7,
    summary:
      'Store and manipulate ordered collections using mutable lists and immutable tuples, master slicing and in-place list methods, and know when to choose each.',
    keyTopics: [
      'Lists & Mutability',
      'List Slicing',
      'List Methods (append, sort, reverse, insert, remove, pop)',
      'Tuples & Immutability',
      'Single-Element Tuple Syntax',
      'List vs Tuple Comparison',
    ],
    sections: [
      {
        heading: '1. Lists in Python',
        intro: 'A list is a built-in data type that stores a collection of values in square brackets [ ]. It can store elements of different types (int, float, str, etc.). Unlike strings, lists are mutable.',
        codeBlocks: [
          {
            code: 'marks = [87, 64, 33, 95, 76]\nstudent = ["Karan", 85, "Delhi"]\n\nprint(marks)\nprint(student)\nprint(marks[0])     # first element\nprint(student[2])',
            output: "[87, 64, 33, 95, 76]\n['Karan', 85, 'Delhi']\n87\nDelhi",
          },
          {
            label: 'Lists are mutable',
            code: 'student = ["Karan", 85, "Delhi"]\nstudent[0] = "Arjun"   # allowed in Python\nprint(student)\nprint(len(student))    # length of the list',
            output: "['Arjun', 85, 'Delhi']\n3",
          },
        ],
      },
      {
        heading: '2. List Slicing',
        intro: 'List slicing works the same way as string slicing: list_name[starting_idx : ending_idx] (ending index is NOT included).',
        pageBreakBefore: true,
        codeBlocks: [
          {
            code: 'marks = [87, 64, 33, 95, 76]\n\nprint(marks[1:4])\nprint(marks[:4])     # same as marks[0:4]\nprint(marks[1:])     # same as marks[1:len(marks)]\nprint(marks[-3:-1])  # negative indexes',
            output: '[64, 33, 95]\n[87, 64, 33, 95]\n[64, 33, 95, 76]\n[33, 95]',
          },
        ],
      },
      {
        heading: '3. List Methods',
        intro: 'These methods modify the original list directly in place.',
        table: {
          headers: ['Method', 'What it does'],
          rows: [
            ['nums.append(el)', 'Adds one element at the end'],
            ['nums.sort()', 'Sorts in ascending order'],
            ['nums.sort(reverse=True)', 'Sorts in descending order'],
            ['nums.reverse()', 'Reverses the list'],
            ['nums.insert(idx, el)', 'Inserts element at the given index'],
            ['nums.remove(el)', 'Removes the first occurrence of the element'],
            ['nums.pop(idx)', 'Removes the element at the given index'],
          ],
        },
        codeBlocks: [
          {
            code: 'nums = [2, 1, 3]\nnums.append(4)\nprint(nums)\n\nnums = [2, 1, 3]\nnums.sort()\nprint(nums)\n\nnums.sort(reverse=True)\nprint(nums)\n\nnums = [2, 1, 3]\nnums.reverse()\nprint(nums)',
            output: '[2, 1, 3, 4]\n[1, 2, 3]\n[3, 2, 1]\n[3, 1, 2]',
          },
          {
            code: 'nums = [2, 1, 3]\nnums.insert(1, 5)   # insert 5 at index 1\nprint(nums)\n\nnums = [2, 1, 3, 1]\nnums.remove(1)      # removes first 1 only\nprint(nums)\n\nnums = [2, 1, 3, 1]\nnums.pop(2)         # removes element at index 2\nprint(nums)',
            output: '[2, 5, 1, 3]\n[2, 3, 1]\n[2, 1, 1]',
          },
        ],
        notes: ['Tip: avoid naming a variable list, because that hides Python’s built-in list() function.'],
      },
      {
        heading: '4. Tuples in Python',
        intro: 'A tuple is a built-in data type that stores an immutable sequence of values in round brackets ( ). Once created, its elements cannot be changed.',
        pageBreakBefore: true,
        codeBlocks: [
          {
            code: 'tup = (87, 64, 33, 95, 76)\nprint(tup[0])\nprint(tup[1:3])\nprint(len(tup))',
            output: '87\n(64, 33)\n5',
          },
          {
            label: 'Tuples are immutable',
            code: 'tup = (87, 64, 33, 95, 76)\ntup[0] = 43   # Error!',
            output: "TypeError: 'tuple' object does not support item assignment",
          },
          {
            label: 'Creating tuples (note the trailing comma for single-element tuples)',
            code: 'tup1 = ()           # empty tuple\ntup2 = (1,)         # single element: comma is required\ntup3 = (1, 2, 3)\n\nprint(type(tup2))\nprint(type((1)))    # without comma, it is just an int',
            output: "<class 'tuple'>\n<class 'int'>",
          },
        ],
      },
      {
        heading: '5. Tuple Methods & List vs Tuple',
        pageBreakBefore: true,
        table: {
          headers: ['Method', 'What it does'],
          rows: [
            ['tup.index(el)', 'Returns the index of the first occurrence'],
            ['tup.count(el)', 'Counts total occurrences of the element'],
          ],
        },
        codeBlocks: [
          {
            code: 'tup = (2, 1, 3, 1)\nprint(tup.index(1))\nprint(tup.count(1))',
            output: '1\n2',
          },
        ],
        subSections: [
          {
            subheading: 'List vs Tuple Comparison',
            table: {
              headers: ['List', 'Tuple'],
              rows: [
                ['Written with square brackets [ ]', 'Written with round brackets ( )'],
                ['Mutable: elements can be changed', 'Immutable: elements cannot be changed'],
                ['Many methods (append, sort, pop...)', 'Only 2 methods (index, count)'],
              ],
            },
          },
        ],
      },
    ],
    markdownContent: '',
  },
  {
    id: 'module-4',
    order: 4,
    lectureNumber: 4,
    title: 'Dictionaries & Sets',
    subtitle: 'Key-Value Mappings, Nested Dictionaries, Unique Sets & Set Operations',
    level: 'Beginner',
    pdfFileName: 'xenosis-python-module-4.pdf',
    pdfPath: '/assets/python-notes/xenosis-python-module-4.pdf',
    originalPageCount: 7,
    summary:
      'Organize structured data using key-value dictionaries and nested mappings, and store unique immutable collections efficiently with sets.',
    keyTopics: [
      'Dictionary Key-Value Pairs',
      'Nested Dictionaries',
      'Dictionary Methods (keys, values, items, get, update)',
      'Sets & Uniqueness Rules',
      'Empty set() vs Empty {}',
      'Set Operations (add, remove, clear, union, intersection)',
    ],
    sections: [
      {
        heading: '1. Dictionary in Python',
        intro: 'Dictionaries store data in key : value pairs inside curly brackets { }.',
        bullets: [
          'Mutable: you can change, add, or remove items.',
          'No duplicate keys: if a key repeats, the latest value replaces the old one.',
          'Values can be of any type: string, number, list, or even another dictionary.',
        ],
        codeBlocks: [
          {
            code: 'info = {\n    "name": "rohan",\n    "cgpa": 9.6,\n    "marks": [98, 97, 95],\n}\n\nprint(info["name"])\nprint(info["cgpa"])\nprint(info["marks"])',
            output: 'rohan\n9.6\n[98, 97, 95]',
          },
          {
            label: 'Update an existing value or add a new key-value pair',
            code: 'info = {"name": "rohan", "cgpa": 9.6}\ninfo["cgpa"] = 9.8      # changes the value\ninfo["city"] = "Delhi"  # adds a new key\nprint(info)',
            output: "{'name': 'rohan', 'cgpa': 9.8, 'city': 'Delhi'}",
          },
        ],
        notes: ['Tip: avoid naming a variable dict, because that hides Python’s built-in dict() function.'],
      },
      {
        heading: '2. Nested Dictionaries',
        intro: 'A dictionary can be stored as a value inside another dictionary.',
        pageBreakBefore: true,
        codeBlocks: [
          {
            code: 'student = {\n    "name": "rohan",\n    "score": {\n        "chem": 98,\n        "phy": 97,\n        "math": 95,\n    },\n}\n\nprint(student["score"])\nprint(student["score"]["math"])',
            output: "{'chem': 98, 'phy': 97, 'math': 95}\n95",
          },
        ],
      },
      {
        heading: '3. Dictionary Methods',
        table: {
          headers: ['Method', 'What it does'],
          rows: [
            ['d.keys()', 'Returns all keys'],
            ['d.values()', 'Returns all values'],
            ['d.items()', 'Returns all (key, value) pairs as tuples'],
            ['d.get("key")', 'Returns value for the key (returns None instead of error if missing)'],
            ['d.update(new_dict)', 'Inserts items from new_dict into the dictionary'],
          ],
        },
        codeBlocks: [
          {
            code: 'student = {"name": "rohan", "cgpa": 9.6}\n\nprint(student.keys())\nprint(student.values())\nprint(student.items())\nprint(list(student.keys()))   # convert to a normal list',
            output: "dict_keys(['name', 'cgpa'])\ndict_values(['rohan', 9.6])\ndict_items([('name', 'rohan'), ('cgpa', 9.6)])\n['name', 'cgpa']",
          },
          {
            code: 'student = {"name": "rohan", "cgpa": 9.6}\n\nprint(student.get("name"))\nprint(student.get("age"))     # missing key returns None\n# print(student["age"])       # missing key raises KeyError\n\nstudent.update({"city": "Delhi", "cgpa": 9.8})\nprint(student)',
            output: "rohan\nNone\n{'name': 'rohan', 'cgpa': 9.8, 'city': 'Delhi'}",
          },
        ],
      },
      {
        heading: '4. Sets in Python',
        intro: 'A set is a collection of unordered items written in curly brackets { }.',
        pageBreakBefore: true,
        bullets: [
          'Each element must be unique: repeated values are stored only once.',
          'Each element must be immutable (numbers, strings, tuples). Lists cannot be stored in a set.',
          'Sets have no index, so nums[0] does not work.',
        ],
        codeBlocks: [
          {
            code: 'nums = {1, 2, 3, 4}\nset2 = {1, 2, 2, 2}   # repeated elements stored only once\n\nprint(nums)\nprint(set2)\nprint(len(set2))',
            output: '{1, 2, 3, 4}\n{1, 2}\n2',
          },
          {
            label: 'Creating an empty set (use set(), NOT {})',
            code: 'null_set = set()\nprint(type(null_set))\nprint(type({}))',
            output: "<class 'set'>\n<class 'dict'>",
          },
        ],
      },
      {
        heading: '5. Set Methods',
        pageBreakBefore: true,
        table: {
          headers: ['Method', 'What it does'],
          rows: [
            ['s.add(el)', 'Adds an element'],
            ['s.remove(el)', 'Removes the element (raises error if missing)'],
            ['s.clear()', 'Empties the set'],
            ['s.pop()', 'Removes and returns an arbitrary value'],
            ['s.union(set2)', 'Combines values of both sets into a new set'],
            ['s.intersection(set2)', 'Returns a new set with only common values'],
          ],
        },
        codeBlocks: [
          {
            code: 'nums = {1, 2, 3}\nnums.add(4)\nnums.add(2)    # already present: no change\nprint(nums)\n\nnums.remove(3)\nprint(nums)\n\nnums.clear()\nprint(nums)',
            output: '{1, 2, 3, 4}\n{1, 2, 4}\nset()',
          },
          {
            code: 'set1 = {1, 2, 3}\nset2 = {2, 3, 4}\n\nprint(set1.union(set2))\nprint(set1.intersection(set2))',
            output: '{1, 2, 3, 4}\n{2, 3}',
          },
        ],
      },
    ],
    markdownContent: '',
  },
  {
    id: 'module-5',
    order: 5,
    lectureNumber: 5,
    title: 'Loops',
    subtitle: 'while Loops, for Loops, break/continue, range() & pass',
    level: 'Intermediate',
    pdfFileName: 'xenosis-python-module-5.pdf',
    pdfPath: '/assets/python-notes/xenosis-python-module-5.pdf',
    originalPageCount: 11,
    summary:
      'Automate repetitive work cleanly using while loops, sequential for loops, loop control keywords (break, continue, pass), for-else blocks, and range().',
    keyTopics: [
      'while Loop & Iterators',
      'Infinite Loops & Stopping (Ctrl+C)',
      'break and continue Statements',
      'for Loop & Sequential Traversal',
      'for Loop with else',
      'range(start, stop, step) & pass',
    ],
    sections: [
      {
        heading: '1. Loops in Python',
        intro: 'Loops are used to repeat instructions. Python provides two kinds of loops: while and for.',
      },
      {
        heading: '2. while Loop',
        intro: 'A while loop keeps running as long as its condition evaluates to True. The variable that changes on each iteration is called the iterator.',
        codeBlocks: [
          {
            label: 'Syntax',
            code: 'while condition:\n    # some work',
          },
          {
            label: 'Print "hello" 5 times',
            code: 'count = 1\nwhile count <= 5:\n    print("hello")\n    count += 1',
            output: 'hello\nhello\nhello\nhello\nhello',
          },
          {
            label: 'Print numbers from 1 to 5',
            code: 'i = 1\nwhile i <= 5:\n    print(i)\n    i += 1',
            output: '1\n2\n3\n4\n5',
          },
          {
            label: 'Infinite loop warning',
            code: 'i = 1\nwhile i <= 5:\n    print(i)   # i is never incremented: runs forever!',
          },
        ],
        notes: ['In VS Code or a terminal, press Ctrl + C to stop an infinite loop.'],
      },
      {
        heading: '3. break and continue',
        intro: 'Use control statements inside loops to exit early or skip an iteration.',
        pageBreakBefore: true,
        bullets: [
          'break: terminates the loop immediately when encountered.',
          'continue: skips the rest of the current iteration and moves to the next one.',
        ],
        codeBlocks: [
          {
            label: 'break: stop searching once the number is found',
            code: 'nums = (1, 4, 9, 16, 25, 36, 49, 64, 81, 100)\nx = 36\nidx = 0\n\nwhile idx < len(nums):\n    if nums[idx] == x:\n        print("Found at index", idx)\n        break   # no need to check further\n    idx += 1\n\nprint("End of search")',
            output: 'Found at index 5\nEnd of search',
          },
          {
            label: 'continue: print 1 to 10, skipping multiples of 3',
            code: 'i = 0\nwhile i < 10:\n    i += 1\n    if i % 3 == 0:\n        continue   # skip this number\n    print(i)',
            output: '1\n2\n4\n5\n7\n8\n10',
          },
        ],
        notes: ['Note: in a while loop, update the iterator before continue, otherwise the loop gets stuck.'],
      },
      {
        heading: '4. for Loop & for-else',
        intro: 'A for loop is used for sequential traversal — iterating through each item of a list, string, tuple, etc.',
        pageBreakBefore: true,
        codeBlocks: [
          {
            label: 'Iterating over a list',
            code: 'nums = [1, 2, 3]\nfor el in nums:\n    print(el)',
            output: '1\n2\n3',
          },
          {
            label: 'Iterating over a string',
            code: 'for ch in "Python":\n    print(ch)',
            output: 'P\ny\nt\nh\no\nn',
          },
          {
            label: 'for loop with else (runs only if no break occurs)',
            code: 'nums = [1, 2, 3]\nfor el in nums:\n    print(el)\nelse:\n    print("END")\n\nfor el in nums:\n    if el == 2:\n        break\n    print(el)\nelse:\n    print("END")   # skipped because of break',
            output: '1\n2\n3\nEND\n1',
          },
        ],
      },
      {
        heading: '5. range()',
        intro: 'range(start, stop, step) returns a sequence of numbers. start defaults to 0, step defaults to 1, and it stops before the stop value.',
        pageBreakBefore: true,
        codeBlocks: [
          {
            code: 'for el in range(5):         # 0 to 4\n    print(el)',
            output: '0\n1\n2\n3\n4',
          },
          {
            code: 'for el in range(1, 5):      # 1 to 4\n    print(el)',
            output: '1\n2\n3\n4',
          },
          {
            code: 'for el in range(1, 10, 2):  # 1 to 9, step of 2\n    print(el)',
            output: '1\n3\n5\n7\n9',
          },
        ],
      },
      {
        heading: '6. pass Statement',
        intro: 'pass is a null statement that does nothing. It serves as a placeholder for future code because Python does not allow an empty block.',
        codeBlocks: [
          {
            code: 'for el in range(10):\n    pass   # to be written later\n\nprint("Program continues")',
            output: 'Program continues',
          },
        ],
        notes: ['pass is also commonly used inside exception handling blocks and empty class definitions.'],
      },
    ],
    markdownContent: '',
  },
  {
    id: 'module-6',
    order: 6,
    lectureNumber: 6,
    title: 'Functions & Recursion',
    subtitle: 'Reusable Functions, Default Parameters, Base Cases & Recursive Logic',
    level: 'Intermediate',
    pdfFileName: 'xenosis-python-module-6.pdf',
    pdfPath: '/assets/python-notes/xenosis-python-module-6.pdf',
    originalPageCount: 6,
    summary:
      'Structure programs into clean, reusable functions with parameters, return values, and defaults — then solve self-similar problems using recursion.',
    keyTopics: [
      'def Syntax, Parameters & Arguments',
      'return Values & None',
      'Built-in vs User-defined Functions',
      'Default Parameters',
      'Recursion & Base Case',
      'Recursive Factorial Breakdown',
    ],
    sections: [
      {
        heading: '1. Functions in Python',
        intro: 'A function is a block of statements that performs a specific task. Write it once and call it many times.',
        bullets: [
          'The def keyword starts a function definition.',
          'Parameters are the variable names in the definition; arguments are the actual values passed during the call.',
          'return sends a value back to where the function was called.',
          'A function runs only when it is called.',
        ],
        codeBlocks: [
          {
            label: 'Function syntax & example',
            code: 'def calc_sum(a, b):\n    s = a + b\n    return s\n\nprint(calc_sum(2, 3))\nprint(calc_sum(10, 20))',
            output: '5\n30',
          },
          {
            label: 'A function without return evaluates to None',
            code: 'def greet(name):\n    print("Hello,", name)\n\nresult = greet("Aman")\nprint(result)',
            output: 'Hello, Aman\nNone',
          },
        ],
      },
      {
        heading: '2. Types of Functions',
        table: {
          headers: ['Built-in Functions', 'User-defined Functions'],
          rows: [
            ['Already provided by Python', 'Written by the programmer'],
            ['print(), len(), type(), range()', 'Created with def, like calc_sum()'],
          ],
        },
        notes: ['Tip: avoid naming a function after a built-in (like sum or len), or it shadows the built-in in that scope.'],
      },
      {
        heading: '3. Default Parameters',
        intro: 'A default value can be assigned to a parameter and is used when no argument is provided. Parameters with defaults must come after those without: def f(a, b=2) is valid, while def f(a=1, b) is not.',
        pageBreakBefore: true,
        codeBlocks: [
          {
            code: 'def calc_product(a=1, b=2):\n    return a * b\n\nprint(calc_product())       # uses both defaults\nprint(calc_product(5))      # a = 5, b uses default\nprint(calc_product(5, 6))',
            output: '2\n10\n30',
          },
        ],
      },
      {
        heading: '4. Recursion',
        intro: 'Recursion occurs when a function calls itself repeatedly. Every recursive function requires a base case — a stopping condition. Without it, Python raises a RecursionError.',
        pageBreakBefore: true,
        codeBlocks: [
          {
            label: 'Print n to 1 backwards',
            code: 'def show(n):\n    if n == 0:        # base case\n        return\n    print(n)\n    show(n - 1)       # function calls itself\n\nshow(5)',
            output: '5\n4\n3\n2\n1',
          },
          {
            label: 'Factorial using recursion: n! = n * (n - 1)!',
            code: 'def fact(n):\n    if n == 0 or n == 1:   # base case\n        return 1\n    else:\n        return n * fact(n - 1)\n\nprint(fact(5))',
            output: '120',
          },
          {
            label: 'Trace of fact(4)',
            code: 'fact(4) = 4 * fact(3)\n        = 4 * 3 * fact(2)\n        = 4 * 3 * 2 * fact(1)\n        = 4 * 3 * 2 * 1\n        = 24',
          },
        ],
      },
    ],
    markdownContent: '',
  },
  {
    id: 'module-7',
    order: 7,
    lectureNumber: 7,
    title: 'File I/O',
    subtitle: 'Reading, Writing, Appending, with Syntax & Deleting Files',
    level: 'Intermediate',
    pdfFileName: 'xenosis-python-module-7.pdf',
    pdfPath: '/assets/python-notes/xenosis-python-module-7.pdf',
    originalPageCount: 6,
    summary:
      'Persist program data beyond runtime: open files in the right mode, read full content or line-by-line, write and append safely using with, and remove files via os.',
    keyTopics: [
      'Text vs Binary Files',
      'File Modes (r, w, x, a, b, t, +)',
      'Reading with read() & readline()',
      'Writing & Appending Files',
      'Safe Context Manager: with open()',
      'Deleting Files via os.remove()',
    ],
    sections: [
      {
        heading: '1. File I/O in Python',
        intro: 'Data stored in variables is lost when a program ends; files store data permanently on disk.',
        bullets: [
          'Text files: store plain text, e.g. .txt, .log, .csv, .py.',
          'Binary files: store raw binary data, e.g. .mp4, .mov, .png, .jpeg.',
        ],
        notes: ['Note: a Word document (.docx) is stored as a binary file even though it displays text.'],
      },
      {
        heading: '2. Open, Read and Close a File',
        intro: 'Open a file with open("file_name", "mode") before reading or writing, and close it when finished.',
        table: {
          headers: ['Mode', 'Meaning'],
          rows: [
            ["'r'", 'Open for reading (default)'],
            ["'w'", 'Open for writing: erases file first (creates if missing)'],
            ["'x'", 'Create a new file and open for writing (error if exists)'],
            ["'a'", 'Open for writing: appends to end (creates if missing)'],
            ["'b'", 'Binary mode'],
            ["'t'", 'Text mode (default)'],
            ["'+'", 'Open for updating (reading and writing)'],
          ],
        },
        notes: ['Modes can be combined: rb reads a binary file; r+ reads and writes.'],
      },
      {
        heading: '3. Reading a File',
        intro: 'Suppose sample.txt contains: "Hi everyone\\nwe are learning File I/O\\nusing Python."',
        pageBreakBefore: true,
        table: {
          headers: ['Function', 'What it does'],
          rows: [
            ['f.read()', 'Reads the entire file as one string'],
            ['f.readline()', 'Reads one line at a time'],
          ],
        },
        codeBlocks: [
          {
            label: 'Read entire file',
            code: 'f = open("sample.txt", "r")\ndata = f.read()\nprint(data)\nf.close()',
            output: 'Hi everyone\nwe are learning File I/O\nusing Python.',
          },
          {
            label: 'Read line by line (end="" avoids blank lines)',
            code: 'f = open("sample.txt", "r")\nline1 = f.readline()\nline2 = f.readline()\nprint(line1, end="")\nprint(line2, end="")\nf.close()',
            output: 'Hi everyone\nwe are learning File I/O',
          },
        ],
      },
      {
        heading: '4. Writing & Appending to a File',
        intro: 'w mode overwrites the entire file; a mode adds new content to the end.',
        pageBreakBefore: true,
        codeBlocks: [
          {
            label: 'Write mode (w)',
            code: 'f = open("demo.txt", "w")\nf.write("this is a new line")\nf.close()',
          },
          {
            label: 'Append mode (a) and read back',
            code: 'f = open("demo.txt", "a")\nf.write("\\nthis line is added")\nf.close()\n\nf = open("demo.txt", "r")\nprint(f.read())\nf.close()',
            output: 'this is a new line\nthis line is added',
          },
        ],
      },
      {
        heading: '5. with Syntax & Deleting a File',
        intro: 'Using with ensures Python closes the file automatically when the block ends — no manual f.close() needed.',
        codeBlocks: [
          {
            label: 'with context manager',
            code: 'with open("demo.txt", "r") as f:\n    data = f.read()\nprint(data)\n\nwith open("demo.txt", "w") as f:\n    f.write("new data")',
            output: 'this is a new line\nthis line is added',
          },
          {
            label: 'Deleting a file using the os module',
            code: 'import os\nos.remove("demo.txt")',
          },
        ],
        notes: [
          'Note: to read a file, open it in r mode. Attempting to read a file opened in w or a mode raises an error.',
          'A module is a reusable code library written by another programmer (such as Python’s standard os module).',
        ],
      },
    ],
    markdownContent: '',
  },
  {
    id: 'module-8',
    order: 8,
    lectureNumber: 8,
    title: 'Object Oriented Programming',
    subtitle: 'Classes, Objects, Attributes, __init__, Methods, @staticmethod, Abstraction & Encapsulation',
    level: 'Core OOP',
    pdfFileName: 'xenosis-python-module-8.pdf',
    pdfPath: '/assets/python-notes/xenosis-python-module-8.pdf',
    originalPageCount: 5,
    summary:
      'Model real-world entities in code with classes and objects, initialize state via __init__, separate class vs instance attributes, write instance and static methods, and apply abstraction & encapsulation.',
    keyTopics: [
      'Classes & Objects',
      'Class vs Instance Attributes',
      '__init__ Constructor & self',
      'Instance Methods',
      '@staticmethod & Decorators',
      'Abstraction & Encapsulation',
    ],
    sections: [
      {
        heading: '1. OOP in Python',
        intro: 'To map code to real-world scenarios, we use objects. Programming with objects is called Object-Oriented Programming (OOP). For example, every student has a name and marks, and can perform actions like calculating an average — OOP bundles that data and behavior together.',
      },
      {
        heading: '2. Class and Object',
        bullets: [
          'A class is a blueprint for creating objects.',
          'An object (instance) is a real entity created from that blueprint.',
        ],
        codeBlocks: [
          {
            code: '# creating class\nclass Student:\n    name = "karan kumar"\n\n# creating object (instance)\ns1 = Student()\nprint(s1.name)',
            output: 'karan kumar',
          },
        ],
      },
      {
        heading: '3. Class and Instance Attributes',
        pageBreakBefore: true,
        bullets: [
          'Class attribute (Class.attr): shared by all objects of the class.',
          'Instance attribute (obj.attr): belongs to one particular object.',
          'If an object defines an instance attribute with the same name as a class attribute, the instance attribute takes precedence for that object.',
        ],
        codeBlocks: [
          {
            code: 'class Student:\n    college_name = "ABC College"   # class attribute\n\n    def __init__(self, name):\n        self.name = name           # instance attribute\n\ns1 = Student("karan")\ns2 = Student("arjun")\n\nprint(s1.name, s2.name)\nprint(Student.college_name)\nprint(s1.college_name)',
            output: 'karan arjun\nABC College\nABC College',
          },
        ],
      },
      {
        heading: '4. __init__ Function (Constructor)',
        intro: 'Every class can define __init__(), which executes automatically whenever a new object is created. It assigns initial values to the object. self refers to the current instance and is passed automatically by Python.',
        codeBlocks: [
          {
            code: 'class Student:\n    def __init__(self, fullname):\n        self.name = fullname\n\ns1 = Student("karan")\nprint(s1.name)',
            output: 'karan',
          },
        ],
      },
      {
        heading: '5. Methods',
        intro: 'Methods are functions that belong to objects. Their first parameter is self.',
        pageBreakBefore: true,
        codeBlocks: [
          {
            code: 'class Student:\n    def __init__(self, fullname):\n        self.name = fullname\n\n    def hello(self):\n        print("hello", self.name)\n\ns1 = Student("karan")\ns1.hello()',
            output: 'hello karan',
          },
        ],
      },
      {
        heading: '6. Static Methods & Decorators',
        intro: 'Static methods do not use the self parameter. They operate at the class level and are marked with the @staticmethod decorator. Decorators wrap another function to extend its behavior without permanently modifying it.',
        codeBlocks: [
          {
            code: 'class Student:\n    @staticmethod           # decorator\n    def college():\n        print("ABC College")\n\nStudent.college()\ns1 = Student()\ns1.college()',
            output: 'ABC College\nABC College',
          },
        ],
      },
      {
        heading: '7. Core OOP Concepts: Abstraction & Encapsulation',
        bullets: [
          'Abstraction: Hiding the internal implementation details of a class and showing only the essential features to the user. Example: when you call car.start(), you do not need to know how the engine works inside.',
          'Encapsulation: Wrapping data (attributes) and functions (methods) into a single unit (an object). Example: the Student class keeps name and marks together with the get_avg() method that operates on them.',
        ],
      },
    ],
    markdownContent: '',
  },
];

// Build markdownContent for each module dynamically so inline reader matches PDF notes cleanly
function buildModuleMarkdown(mod: PythonModuleDefinition): string {
  const parts: string[] = [];
  parts.push(`# Module ${mod.order}: ${mod.title}`);
  parts.push(mod.summary);

  for (const sec of mod.sections) {
    if (sec.heading === '13b. Type Casting Examples') {
      if (sec.codeBlocks) {
        for (const cb of sec.codeBlocks) {
          parts.push(`\`\`\`python\n${cb.code}\n\`\`\``);
          if (cb.output) {
            parts.push(`**Output:**\n\`\`\`text\n${cb.output}\n\`\`\``);
          }
        }
      }
      continue;
    }

    parts.push(`## ${sec.heading}`);
    if (sec.intro) parts.push(sec.intro);
    if (sec.diagramBoxes?.length) {
      parts.push(`\`${sec.diagramBoxes.join('  →  ')}\``);
    }
    if (sec.bullets?.length) {
      parts.push(sec.bullets.map((b) => `- ${b}`).join('\n'));
    }
    if (sec.table) {
      const header = sec.table.headers.map((h) => h || '—').join(' | ');
      parts.push(`> **${header}**`);
    }
    if (sec.codeBlocks?.length) {
      for (const cb of sec.codeBlocks) {
        if (cb.label) parts.push(`### ${cb.label}`);
        parts.push(`\`\`\`python\n${cb.code}\n\`\`\``);
        if (cb.output) {
          parts.push(`**Output:**\n\`\`\`text\n${cb.output}\n\`\`\``);
        }
      }
    }
    if (sec.subSections?.length) {
      for (const sub of sec.subSections) {
        parts.push(`### ${sub.subheading}`);
        if (sub.text) parts.push(sub.text);
        if (sub.code) {
          parts.push(`\`\`\`python\n${sub.code}\n\`\`\``);
          if (sub.output) {
            parts.push(`**Output:**\n\`\`\`text\n${sub.output}\n\`\`\``);
          }
        }
      }
    }
    if (sec.notes?.length) {
      parts.push(sec.notes.map((n) => `> ${n}`).join('\n\n'));
    }
  }

  return parts.join('\n\n');
}

for (const mod of PYTHON_MODULES) {
  mod.markdownContent = buildModuleMarkdown(mod);
}

/**
 * ALL 28 Practice Exercise Cards extracted from the 8 uploaded lecture notes,
 * deliberately separated from the lecture notes PDFs into their own in-course lab.
 */
export const PYTHON_PRACTICE_PROBLEMS: PracticeProblem[] = [
  // Module 1: Python Basics (4)
  {
    id: 'm1-q1',
    moduleOrder: 1,
    moduleId: 'module-1',
    moduleTitle: 'Python Basics',
    category: 'Input & Operators',
    codeLabel: 'Q1',
    question: 'Write a program to input 2 numbers and print their sum.',
    hint: 'Use int(input(...)) to convert both user inputs from strings to integers before adding.',
    solution: 'a = int(input("Enter first number: "))\nb = int(input("Enter second number: "))\n\nprint("Sum =", a + b)',
    output: 'Enter first number: 12\nEnter second number: 8\nSum = 20',
  },
  {
    id: 'm1-q2',
    moduleOrder: 1,
    moduleId: 'module-1',
    moduleTitle: 'Python Basics',
    category: 'Arithmetic',
    codeLabel: 'Q2',
    question: 'Write a program to input the side of a square and print its area.',
    hint: 'Use float(input(...)) to support decimal sides and multiply side * side (or side ** 2).',
    solution: 'side = float(input("Enter side of square: "))\narea = side * side   # or side ** 2\n\nprint("Area =", area)',
    output: 'Enter side of square: 5\nArea = 25.0',
  },
  {
    id: 'm1-q3',
    moduleOrder: 1,
    moduleId: 'module-1',
    moduleTitle: 'Python Basics',
    category: 'Floats',
    codeLabel: 'Q3',
    question: 'Write a program to input 2 floating-point numbers and print their average.',
    hint: 'Wrap (a + b) in parentheses before dividing by 2 so addition runs first.',
    solution: 'a = float(input("Enter first number: "))\nb = float(input("Enter second number: "))\n\naverage = (a + b) / 2\nprint("Average =", average)',
    output: 'Enter first number: 4.5\nEnter second number: 7.5\nAverage = 6.0',
  },
  {
    id: 'm1-q4',
    moduleOrder: 1,
    moduleId: 'module-1',
    moduleTitle: 'Python Basics',
    category: 'Comparison',
    codeLabel: 'Q4',
    question: 'Input 2 integers a and b. Print True if a is greater than or equal to b, otherwise print False.',
    hint: 'The comparison expression a >= b evaluates directly to a boolean.',
    solution: 'a = int(input("Enter a: "))\nb = int(input("Enter b: "))\n\nprint(a >= b)',
    output: 'Enter a: 10\nEnter b: 7\nTrue',
    explanation: 'The comparison a >= b itself returns True or False, so we can print it directly.',
  },

  // Module 2: Strings & Conditionals (5)
  {
    id: 'm2-q1',
    moduleOrder: 2,
    moduleId: 'module-2',
    moduleTitle: 'Strings & Conditionals',
    category: 'Strings',
    codeLabel: 'Q1',
    question: "Write a program to input the user's first name and print its length.",
    hint: 'Pass the string returned by input() to len().',
    solution: 'name = input("Enter your first name: ")\nprint("Length of your name is", len(name))',
    output: 'Enter your first name: Rohan\nLength of your name is 5',
  },
  {
    id: 'm2-q2',
    moduleOrder: 2,
    moduleId: 'module-2',
    moduleTitle: 'Strings & Conditionals',
    category: 'Strings',
    codeLabel: 'Q2',
    question: "Write a program to find the occurrence of '$' in a string.",
    hint: 'Use the built-in .count() string method.',
    solution: 'text = "Hi $ I am $ learning Python $"\nprint("Occurrences of $ :", text.count("$"))',
    output: 'Occurrences of $ : 3',
  },
  {
    id: 'm2-q3',
    moduleOrder: 2,
    moduleId: 'module-2',
    moduleTitle: 'Strings & Conditionals',
    category: 'Conditionals',
    codeLabel: 'Q3',
    question: 'Write a program to check if a number entered by the user is odd or even.',
    hint: 'Check whether num % 2 == 0.',
    solution: 'num = int(input("Enter a number: "))\n\nif num % 2 == 0:\n    print("Even")\nelse:\n    print("Odd")',
    output: 'Enter a number: 7\nOdd',
  },
  {
    id: 'm2-q4',
    moduleOrder: 2,
    moduleId: 'module-2',
    moduleTitle: 'Strings & Conditionals',
    category: 'Conditionals',
    codeLabel: 'Q4',
    question: 'Write a program to find the greatest of 3 numbers entered by the user.',
    hint: 'Compare a against both b and c using `and`; otherwise compare b against c.',
    solution:
      'a = int(input("Enter first number: "))\nb = int(input("Enter second number: "))\nc = int(input("Enter third number: "))\n\nif a >= b and a >= c:\n    print("Greatest is", a)\nelif b >= c:\n    print("Greatest is", b)\nelse:\n    print("Greatest is", c)',
    output: 'Enter first number: 12\nEnter second number: 45\nEnter third number: 30\nGreatest is 45',
  },
  {
    id: 'm2-q5',
    moduleOrder: 2,
    moduleId: 'module-2',
    moduleTitle: 'Strings & Conditionals',
    category: 'Conditionals',
    codeLabel: 'Q5',
    question: 'Write a program to check if a number is a multiple of 7 or not.',
    hint: 'Use the modulo operator: num % 7 == 0.',
    solution:
      'num = int(input("Enter a number: "))\n\nif num % 7 == 0:\n    print(num, "is a multiple of 7")\nelse:\n    print(num, "is not a multiple of 7")',
    output: 'Enter a number: 49\n49 is a multiple of 7',
  },

  // Module 3: Lists & Tuples (4)
  {
    id: 'm3-q1',
    moduleOrder: 3,
    moduleId: 'module-3',
    moduleTitle: 'Lists & Tuples',
    category: 'Lists',
    codeLabel: 'Q1',
    question: 'Ask the user to enter the names of their 3 favorite movies and store them in a list.',
    hint: 'Initialize an empty list [] and call .append(input(...)) three times.',
    solution:
      'movies = []\n\nmovies.append(input("Enter 1st movie: "))\nmovies.append(input("Enter 2nd movie: "))\nmovies.append(input("Enter 3rd movie: "))\n\nprint(movies)',
    output: "Enter 1st movie: 3 Idiots\nEnter 2nd movie: Dangal\nEnter 3rd movie: Inception\n['3 Idiots', 'Dangal', 'Inception']",
  },
  {
    id: 'm3-q2',
    moduleOrder: 3,
    moduleId: 'module-3',
    moduleTitle: 'Lists & Tuples',
    category: 'Lists',
    codeLabel: 'Q2',
    question: 'Check if a list is a palindrome (reads the same forwards and backwards).',
    hint: 'Make a copy using .copy() first so .reverse() does not destroy the original order.',
    solution:
      'nums = [1, 2, 3, 2, 1]\n\ncopy_nums = nums.copy()   # make a copy first\ncopy_nums.reverse()       # reverse the copy, not the original\n\nif nums == copy_nums:\n    print("Palindrome")\nelse:\n    print("Not a palindrome")',
    output: 'Palindrome',
    explanation: 'We use copy() because reverse() modifies the list in place.',
  },
  {
    id: 'm3-q3',
    moduleOrder: 3,
    moduleId: 'module-3',
    moduleTitle: 'Lists & Tuples',
    category: 'Tuples',
    codeLabel: 'Q3',
    question: 'Count the number of students with the "A" grade in the tuple ("C", "D", "A", "A", "B", "B", "A").',
    hint: 'Use the tuple .count() method.',
    solution: 'grades = ("C", "D", "A", "A", "B", "B", "A")\nprint("Students with A grade:", grades.count("A"))',
    output: 'Students with A grade: 3',
  },
  {
    id: 'm3-q4',
    moduleOrder: 3,
    moduleId: 'module-3',
    moduleTitle: 'Lists & Tuples',
    category: 'Lists',
    codeLabel: 'Q4',
    question: 'Store the values ["C", "D", "A", "A", "B", "B", "A"] in a list and sort them from "A" to "D".',
    hint: 'Call .sort() on the list.',
    solution: 'grades = ["C", "D", "A", "A", "B", "B", "A"]\ngrades.sort()\nprint(grades)',
    output: "['A', 'A', 'A', 'B', 'B', 'C', 'D']",
  },

  // Module 4: Dictionaries & Sets (4)
  {
    id: 'm4-q1',
    moduleOrder: 4,
    moduleId: 'module-4',
    moduleTitle: 'Dictionaries & Sets',
    category: 'Dictionaries',
    codeLabel: 'Q1',
    question: 'Store the following word meanings in a Python dictionary: table ("a piece of furniture", "list of facts & figures") and cat ("a small animal").',
    hint: 'When a key has multiple meanings, store them inside a list as the value.',
    solution:
      'dictionary = {\n    "table": ["a piece of furniture", "list of facts & figures"],\n    "cat": "a small animal",\n}\n\nprint(dictionary)',
    output: "{'table': ['a piece of furniture', 'list of facts & figures'], 'cat': 'a small animal'}",
    explanation: '"table" has two meanings, so we store them together in a list.',
  },
  {
    id: 'm4-q2',
    moduleOrder: 4,
    moduleId: 'module-4',
    moduleTitle: 'Dictionaries & Sets',
    category: 'Sets',
    codeLabel: 'Q2',
    question: 'Count the classrooms needed (one per unique subject) for: "python", "java", "C++", "python", "javascript", "java", "python", "java", "C++", "C".',
    hint: 'Store all subjects in a set so duplicates are removed automatically, then use len().',
    solution:
      'subjects = {\n    "python", "java", "C++", "python", "javascript",\n    "java", "python", "java", "C++", "C"\n}\nprint("Classrooms needed:", len(subjects))',
    output: 'Classrooms needed: 5',
    explanation: 'A set stores only unique subjects, so its length equals the classrooms needed.',
  },
  {
    id: 'm4-q3',
    moduleOrder: 4,
    moduleId: 'module-4',
    moduleTitle: 'Dictionaries & Sets',
    category: 'Dictionaries',
    codeLabel: 'Q3',
    question: 'Enter marks of 3 subjects (phy, chem, math) from the user and store them in a dictionary.',
    hint: 'Start with marks = {} and assign each subject key one by one.',
    solution:
      'marks = {}\n\nmarks["phy"] = int(input("Enter phy marks: "))\nmarks["chem"] = int(input("Enter chem marks: "))\nmarks["math"] = int(input("Enter math marks: "))\n\nprint(marks)',
    output: "Enter phy marks: 95\nEnter chem marks: 88\nEnter math marks: 97\n{'phy': 95, 'chem': 88, 'math': 97}",
  },
  {
    id: 'm4-q4',
    moduleOrder: 4,
    moduleId: 'module-4',
    moduleTitle: 'Dictionaries & Sets',
    category: 'Sets',
    codeLabel: 'Q4',
    question: 'Store 9 and 9.0 as separate values in a Python set.',
    hint: 'Python considers 9 == 9.0 in sets. Wrap each value with its type inside a tuple.',
    solution:
      'values = {("int", 9), ("float", 9.0)}\nprint(values)\nprint(len(values))',
    output: "{('int', 9), ('float', 9.0)}\n2",
    explanation: 'Because Python treats 9 and 9.0 as equal, a plain set {9, 9.0} keeps only {9}. Pairing each value with its type label keeps both distinct.',
  },

  // Module 5: Loops (12 in notes, consolidated cleanly into the core distinct sets)
  {
    id: 'm5-q1',
    moduleOrder: 5,
    moduleId: 'module-5',
    moduleTitle: 'Loops',
    category: 'while Loop',
    codeLabel: 'Q1',
    question: 'Print numbers from 1 to 100 using a while loop (and try 100 down to 1).',
    hint: 'Use i += 1 to count up, and i -= 1 to count down.',
    solution:
      '# 1 to 100\ni = 1\nwhile i <= 100:\n    print(i)\n    i += 1\n\n# 100 to 1\ni = 100\nwhile i >= 1:\n    print(i)\n    i -= 1',
    output: '1\n2\n3\n...\n100',
  },
  {
    id: 'm5-q2',
    moduleOrder: 5,
    moduleId: 'module-5',
    moduleTitle: 'Loops',
    category: 'while & range()',
    codeLabel: 'Q2',
    question: 'Print the multiplication table of a number n using while or for with range().',
    hint: 'Loop i from 1 to 10 and print n * i.',
    solution:
      'n = int(input("Enter a number: "))\n\nfor i in range(1, 11):\n    print(n, "x", i, "=", n * i)',
    output: 'Enter a number: 7\n7 x 1 = 7\n7 x 2 = 14\n...\n7 x 10 = 70',
  },
  {
    id: 'm5-q3',
    moduleOrder: 5,
    moduleId: 'module-5',
    moduleTitle: 'Loops',
    category: 'Search Loop',
    codeLabel: 'Q3',
    question: 'Search for a number x in the tuple (1, 4, 9, 16, 25, 36, 49, 64, 81, 100) using a for loop.',
    hint: 'Track index idx manually and use break when found, with an else clause for not found.',
    solution:
      'nums = (1, 4, 9, 16, 25, 36, 49, 64, 81, 100)\nx = 49\n\nidx = 0\nfor num in nums:\n    if num == x:\n        print("Found at index", idx)\n        break\n    idx += 1\nelse:\n    print("Not found")',
    output: 'Found at index 6',
  },
  {
    id: 'm5-q4',
    moduleOrder: 5,
    moduleId: 'module-5',
    moduleTitle: 'Loops',
    category: 'Accumulator',
    codeLabel: 'Q4',
    question: 'Find the sum of the first n natural numbers (using while) and the factorial of n (using for).',
    hint: 'Initialize total = 0 for sum and fact = 1 for factorial.',
    solution:
      'n = int(input("Enter n: "))\n\n# Sum using while\ntotal = 0\ni = 1\nwhile i <= n:\n    total += i\n    i += 1\nprint("Sum =", total)\n\n# Factorial using for\nfact = 1\nfor i in range(1, n + 1):\n    fact *= i\nprint("Factorial =", fact)',
    output: 'Enter n: 5\nSum = 15\nFactorial = 120',
  },

  // Module 6: Functions & Recursion (3 compact grouped sets = 6 original questions)
  {
    id: 'm6-q1',
    moduleOrder: 6,
    moduleId: 'module-6',
    moduleTitle: 'Functions & Recursion',
    category: 'Functions',
    codeLabel: 'Q1',
    question: 'Write functions to (a) print the length of a list and (b) print all elements of a list on a single line.',
    hint: 'Use end=" " inside print() to keep elements on the same line.',
    solution:
      'def print_len(items):\n    print(len(items))\n\ndef print_list(items):\n    for item in items:\n        print(item, end=" ")\n    print()\n\ncities = ["Delhi", "Mumbai", "Pune"]\nprint_len(cities)\nprint_list(cities)',
    output: '3\nDelhi Mumbai Pune',
  },
  {
    id: 'm6-q2',
    moduleOrder: 6,
    moduleId: 'module-6',
    moduleTitle: 'Functions & Recursion',
    category: 'Functions',
    codeLabel: 'Q2',
    question: 'Write a function to compute the factorial of n and another function to convert USD to INR with a default exchange rate.',
    hint: 'Pass rate=83 as a default parameter so callers can optionally override it.',
    solution:
      'def factorial(n):\n    fact = 1\n    for i in range(1, n + 1):\n        fact *= i\n    return fact\n\ndef usd_to_inr(usd, rate=83):\n    return usd * rate\n\nprint(factorial(5))\nprint(usd_to_inr(10))\nprint(usd_to_inr(10, 88))',
    output: '120\n830\n880',
  },
  {
    id: 'm6-q3',
    moduleOrder: 6,
    moduleId: 'module-6',
    moduleTitle: 'Functions & Recursion',
    category: 'Recursion',
    codeLabel: 'Q3',
    question: 'Write recursive functions to (a) calculate the sum of the first n natural numbers and (b) print all elements in a list.',
    hint: 'Define clear base cases: n == 0 returns 0; idx == len(items) returns.',
    solution:
      'def calc_sum(n):\n    if n == 0:\n        return 0\n    return n + calc_sum(n - 1)\n\ndef print_list(items, idx=0):\n    if idx == len(items):\n        return\n    print(items[idx])\n    print_list(items, idx + 1)\n\nprint(calc_sum(5))\nprint_list(["mango", "apple", "banana"])',
    output: '15\nmango\napple\nbanana',
  },

  // Module 7: File I/O (2 practice cards covering all 5 original tasks)
  {
    id: 'm7-q1',
    moduleOrder: 7,
    moduleId: 'module-7',
    moduleTitle: 'File I/O',
    category: 'File Write & Replace',
    codeLabel: 'Q1',
    question: 'Create "practice.txt" with sample lines mentioning "Java", then write a function to replace all occurrences of "Java" with "Python" and check if "learning" exists.',
    hint: 'Read the entire file with r mode, run .replace("Java", "Python"), and write back with w mode.',
    solution:
      'with open("practice.txt", "w") as f:\n    f.write("Hi everyone\\nwe are learning File I/O\\n")\n    f.write("using Java.\\nI like programming in Java.")\n\ndef replace_java():\n    with open("practice.txt", "r") as f:\n        data = f.read()\n    new_data = data.replace("Java", "Python")\n    with open("practice.txt", "w") as f:\n        f.write(new_data)\n\nreplace_java()\n\nwith open("practice.txt", "r") as f:\n    data = f.read()\n    print(data)\n    print("Found" if "learning" in data else "Not found")',
    output: 'Hi everyone\nwe are learning File I/O\nusing Python.\nI like programming in Python.\nFound',
  },
  {
    id: 'm7-q2',
    moduleOrder: 7,
    moduleId: 'module-7',
    moduleTitle: 'File I/O',
    category: 'Line Search & Parsing',
    codeLabel: 'Q2',
    question: 'Write a function to find the first line number containing a word (-1 if missing), and count even numbers from a comma-separated file "numbers.txt".',
    hint: 'Iterate line by line for line search; use data.split(",") and int(num) % 2 == 0 for even count.',
    solution:
      'def check_line(word):\n    line_no = 1\n    with open("practice.txt", "r") as f:\n        for line in f:\n            if word in line:\n                return line_no\n            line_no += 1\n    return -1\n\nprint(check_line("learning"))\nprint(check_line("hello"))\n\n# Even number count from numbers.txt (e.g. "1,2,3,4,5,6,7,8,9,10,12,15")\ncount = 0\nwith open("numbers.txt", "r") as f:\n    nums = f.read().split(",")\nfor num in nums:\n    if int(num) % 2 == 0:\n        count += 1\nprint("Even numbers:", count)',
    output: '2\n-1\nEven numbers: 6',
  },

  // Module 8: OOPs (2)
  {
    id: 'm8-q1',
    moduleOrder: 8,
    moduleId: 'module-8',
    moduleTitle: 'Object Oriented Programming',
    category: 'Classes & Methods',
    codeLabel: 'Q1',
    question: 'Create a Student class that accepts name and marks of 3 subjects in the constructor, and add a method to print the average.',
    hint: 'Store name and marks on self inside __init__, then compute sum(self.marks) / len(self.marks).',
    solution:
      'class Student:\n    def __init__(self, name, marks):\n        self.name = name\n        self.marks = marks\n\n    def get_avg(self):\n        avg = sum(self.marks) / len(self.marks)\n        print(self.name, "average:", avg)\n\ns1 = Student("Tony Stark", [99, 98, 97])\ns1.get_avg()',
    output: 'Tony Stark average: 98.0',
  },
  {
    id: 'm8-q2',
    moduleOrder: 8,
    moduleId: 'module-8',
    moduleTitle: 'Object Oriented Programming',
    category: 'Encapsulation',
    codeLabel: 'Q2',
    question: 'Create an Account class with balance and account number attributes, and methods for debit, credit, and printing the balance.',
    hint: 'Call self.get_balance() inside both debit() and credit() after updating self.balance.',
    solution:
      'class Account:\n    def __init__(self, balance, acc_no):\n        self.balance = balance\n        self.acc_no = acc_no\n\n    def debit(self, amount):\n        self.balance -= amount\n        print("Rs.", amount, "was debited")\n        self.get_balance()\n\n    def credit(self, amount):\n        self.balance += amount\n        print("Rs.", amount, "was credited")\n        self.get_balance()\n\n    def get_balance(self):\n        print("Total balance =", self.balance)\n\nacc1 = Account(10000, 12345)\nacc1.debit(1000)\nacc1.credit(500)',
    output: 'Rs. 1000 was debited\nTotal balance = 9000\nRs. 500 was credited\nTotal balance = 9500',
    explanation: 'A method can invoke another method on the same object using self (e.g., self.get_balance()).',
  },
];

export const PYTHON_FAQS: PythonFaqItem[] = [
  {
    question: 'Is this Python Certification Course really free?',
    answer:
      'Yes. All 8 modules, the Xenosis-branded PDF lecture notes, the inline practice exercises, and the downloadable certificate PDF are 100% free with no hidden fees.',
  },
  {
    question: 'Why are practice problems separated from the PDF notes?',
    answer:
      'To keep each lecture note PDF focused as a clean, printable concept reference guide. Each module’s practice exercises appear directly below its notes inside the course once you finish reading them, complete with hints, solutions, and expected outputs.',
  },
  {
    question: 'How do I complete a module and unlock the next one?',
    answer:
      'Each module follows a 3-step flow: review the notes or PDF (Step 1), solve and mark that module’s inline practice exercises as solved (Step 2), then click Complete Module (Step 3) to unlock the next module in sequence.',
  },
  {
    question: 'Do I get a certificate after completing all 8 modules?',
    answer:
      'Yes. As soon as you complete all 8 modules, the View & Download Certificate button unlocks so you can download your personalized Xenosis Python Certification Course PDF certificate.',
  },
  {
    question: 'Do I need to sign in and enroll first?',
    answer:
      'Yes. Sign in with your Google account and complete the free enrollment form to unlock Module 1. All remaining modules unlock sequentially as you finish each previous module.',
  },
];
