const QuestionGenerator = {
    difficulties: {
        preschool: {
            name: '幼儿',
            maxNumber: 20,
            operations: ['+', '-'],
            questionTypes: ['basic', 'counting'],
            timeLimit: 20,
            scorePerQuestion: 10
        },
        elementary: {
            name: '小学',
            maxNumber: 100,
            operations: ['+', '-', '*', '/'],
            questionTypes: ['basic', 'mixed', 'number_combination'],
            timeLimit: 15,
            scorePerQuestion: 15
        },
        middle: {
            name: '初中',
            maxNumber: 1000,
            operations: ['+', '-', '*', '/'],
            questionTypes: ['basic', 'mixed', 'number_combination', 'make_number'],
            timeLimit: 12,
            scorePerQuestion: 20
        }
    },

    questionTypes: {
        basic: {
            name: '基础运算',
            description: '简单的加减乘除运算'
        },
        mixed: {
            name: '混合运算',
            description: '包含括号和多步运算'
        },
        number_combination: {
            name: '数字组合',
            description: '从给定数字中选择组合出答案'
        },
        make_number: {
            name: '凑数运算',
            description: '使用给定数字和运算符凑出目标数'
        },
        counting: {
            name: '计数运算',
            description: '简单的计数和基础运算'
        }
    },

    generateQuestion: function(difficulty, questionType = null) {
        const diffConfig = this.difficulties[difficulty];
        
        if (!questionType) {
            questionType = Helpers.randomChoice(diffConfig.questionTypes);
        }
        
        let question;
        switch (questionType) {
            case 'basic':
                question = this.generateBasicQuestion(difficulty);
                break;
            case 'mixed':
                question = this.generateMixedQuestion(difficulty);
                break;
            case 'number_combination':
                question = this.generateNumberCombinationQuestion(difficulty);
                break;
            case 'make_number':
                question = this.generateMakeNumberQuestion(difficulty);
                break;
            case 'counting':
                question = this.generateCountingQuestion(difficulty);
                break;
            default:
                question = this.generateBasicQuestion(difficulty);
        }
        
        return {
            ...question,
            difficulty: difficulty,
            timeLimit: diffConfig.timeLimit,
            scorePerQuestion: diffConfig.scorePerQuestion
        };
    },

    generateBasicQuestion: function(difficulty) {
        const diffConfig = this.difficulties[difficulty];
        const operation = Helpers.randomChoice(diffConfig.operations);
        let num1, num2, answer, questionText, explanation;
        
        switch (operation) {
            case '+':
                num1 = Helpers.randomInt(1, diffConfig.maxNumber);
                num2 = Helpers.randomInt(1, diffConfig.maxNumber);
                answer = num1 + num2;
                questionText = `${num1} + ${num2} = ?`;
                explanation = `${num1} 加上 ${num2} 等于 ${answer}`;
                break;
                
            case '-':
                num1 = Helpers.randomInt(1, diffConfig.maxNumber);
                num2 = Helpers.randomInt(1, num1);
                answer = num1 - num2;
                questionText = `${num1} - ${num2} = ?`;
                explanation = `${num1} 减去 ${num2} 等于 ${answer}`;
                break;
                
            case '*':
                const maxMultiplier = difficulty === 'elementary' ? 12 : 20;
                num1 = Helpers.randomInt(1, maxMultiplier);
                num2 = Helpers.randomInt(1, maxMultiplier);
                answer = num1 * num2;
                questionText = `${num1} × ${num2} = ?`;
                explanation = `${num1} 乘以 ${num2} 等于 ${answer}`;
                break;
                
            case '/':
                num2 = Helpers.randomInt(1, difficulty === 'elementary' ? 12 : 20);
                answer = Helpers.randomInt(1, difficulty === 'elementary' ? 12 : 20);
                num1 = num2 * answer;
                questionText = `${num1} ÷ ${num2} = ?`;
                explanation = `${num1} 除以 ${num2} 等于 ${answer}`;
                break;
        }
        
        return {
            type: 'basic',
            typeName: this.questionTypes.basic.name,
            operation: operation,
            question: questionText,
            answer: answer,
            explanation: explanation,
            numbers: [num1, num2]
        };
    },

    generateMixedQuestion: function(difficulty) {
        const diffConfig = this.difficulties[difficulty];
        let questionText, answer, explanation;
        
        const patterns = [
            () => {
                const a = Helpers.randomInt(1, 30);
                const b = Helpers.randomInt(1, 20);
                const c = Helpers.randomInt(1, 10);
                answer = a + b * c;
                questionText = `${a} + ${b} × ${c} = ?`;
                explanation = `先算乘法: ${b} × ${c} = ${b * c}，再算加法: ${a} + ${b * c} = ${answer}`;
                return { numbers: [a, b, c] };
            },
            () => {
                const a = Helpers.randomInt(1, 30);
                const b = Helpers.randomInt(1, 10);
                const c = Helpers.randomInt(1, 10);
                answer = (a + b) * c;
                questionText = `(${a} + ${b}) × ${c} = ?`;
                explanation = `先算括号里的: ${a} + ${b} = ${a + b}，再算乘法: ${a + b} × ${c} = ${answer}`;
                return { numbers: [a, b, c] };
            },
            () => {
                const a = Helpers.randomInt(20, 100);
                const b = Helpers.randomInt(1, 10);
                const c = Helpers.randomInt(1, 10);
                answer = a - b * c;
                questionText = `${a} - ${b} × ${c} = ?`;
                explanation = `先算乘法: ${b} × ${c} = ${b * c}，再算减法: ${a} - ${b * c} = ${answer}`;
                return { numbers: [a, b, c] };
            },
            () => {
                const a = Helpers.randomInt(1, 10);
                const b = Helpers.randomInt(1, 10);
                const c = Helpers.randomInt(1, 10);
                answer = a * b + c;
                questionText = `${a} × ${b} + ${c} = ?`;
                explanation = `先算乘法: ${a} × ${b} = ${a * b}，再算加法: ${a * b} + ${c} = ${answer}`;
                return { numbers: [a, b, c] };
            },
            () => {
                const a = Helpers.randomInt(2, 10);
                const b = Helpers.randomInt(2, 10);
                const c = Helpers.randomInt(2, 10);
                const product = a * b;
                answer = product / c;
                while (!Number.isInteger(answer)) {
                    a = Helpers.randomInt(2, 10);
                    b = Helpers.randomInt(2, 10);
                    c = Helpers.randomInt(2, 10);
                    product = a * b;
                    answer = product / c;
                }
                questionText = `${a} × ${b} ÷ ${c} = ?`;
                explanation = `从左到右计算: ${a} × ${b} = ${product}，${product} ÷ ${c} = ${answer}`;
                return { numbers: [a, b, c] };
            }
        ];
        
        const selected = Helpers.randomChoice(patterns)();
        
        return {
            type: 'mixed',
            typeName: this.questionTypes.mixed.name,
            question: questionText,
            answer: answer,
            explanation: explanation,
            numbers: selected.numbers
        };
    },

    generateNumberCombinationQuestion: function(difficulty) {
        const diffConfig = this.difficulties[difficulty];
        const target = Helpers.randomInt(10, Math.min(diffConfig.maxNumber, 50));
        
        const numCount = Helpers.randomInt(4, 6);
        const numbers = [];
        
        let remaining = target;
        for (let i = 0; i < numCount - 1; i++) {
            const maxNum = Math.max(1, Math.min(remaining - (numCount - i - 1), 20));
            const num = Helpers.randomInt(1, maxNum);
            numbers.push(num);
            remaining -= num;
        }
        numbers.push(remaining);
        
        const distractors = [];
        for (let i = 0; i < 3; i++) {
            distractors.push(Helpers.randomInt(1, 30));
        }
        
        const allNumbers = Helpers.shuffleArray([...numbers, ...distractors]);
        
        const questionText = `从这些数字中选择组合出 ${target}：${allNumbers.join(', ')}`;
        const explanation = `正确组合: ${numbers.join(' + ')} = ${target}`;
        
        return {
            type: 'number_combination',
            typeName: this.questionTypes.number_combination.name,
            question: questionText,
            answer: target,
            explanation: explanation,
            numbers: allNumbers,
            targetNumbers: numbers,
            target: target
        };
    },

    generateMakeNumberQuestion: function(difficulty) {
        const diffConfig = this.difficulties[difficulty];
        
        const patterns = [
            () => {
                const a = Helpers.randomInt(1, 10);
                const b = Helpers.randomInt(1, 10);
                const c = Helpers.randomInt(1, 5);
                const operations = Helpers.randomChoice([
                    { ops: ['+', '+'], answer: a + b + c },
                    { ops: ['+', '-'], answer: a + b - c },
                    { ops: ['*', '+'], answer: a * b + c },
                    { ops: ['*', '-'], answer: a * b - c }
                ]);
                
                const questionText = `使用数字 ${a}, ${b}, ${c} 和运算符 +, -, × 计算出 ${operations.answer}`;
                const explanation = `示例: ${a} ${operations.ops[0] === '*' ? '×' : operations.ops[0]} ${b} ${operations.ops[1] === '*' ? '×' : operations.ops[1]} ${c} = ${operations.answer}`;
                
                return {
                    question: questionText,
                    answer: operations.answer,
                    explanation: explanation,
                    numbers: [a, b, c],
                    target: operations.answer
                };
            },
            () => {
                const a = Helpers.randomInt(2, 10);
                const b = Helpers.randomInt(2, 10);
                const target = a * b;
                
                const questionText = `使用乘法计算出 ${target}，两个数字都在 2-10 之间`;
                const explanation = `正确答案: ${a} × ${b} = ${target}`;
                
                return {
                    question: questionText,
                    answer: target,
                    explanation: explanation,
                    numbers: [a, b],
                    target: target
                };
            }
        ];
        
        const result = Helpers.randomChoice(patterns)();
        
        return {
            type: 'make_number',
            typeName: this.questionTypes.make_number.name,
            ...result
        };
    },

    generateCountingQuestion: function(difficulty) {
        const diffConfig = this.difficulties[difficulty];
        const count = Helpers.randomInt(3, 10);
        const addend = Helpers.randomInt(1, 10);
        
        const questionText = `你有 ${count} 个苹果，妈妈又给了你 ${addend} 个，你现在有多少个苹果？`;
        const answer = count + addend;
        const explanation = `${count} 个苹果 + ${addend} 个苹果 = ${answer} 个苹果`;
        
        return {
            type: 'counting',
            typeName: this.questionTypes.counting.name,
            question: questionText,
            answer: answer,
            explanation: explanation,
            numbers: [count, addend]
        };
    },

    generateLevelQuestions: function(difficulty, count = 10) {
        const diffConfig = this.difficulties[difficulty];
        const questions = [];
        
        for (let i = 0; i < count; i++) {
            const questionType = Helpers.randomChoice(diffConfig.questionTypes);
            questions.push(this.generateQuestion(difficulty, questionType));
        }
        
        return questions;
    },

    validateAnswer: function(question, userAnswer) {
        const userNum = parseFloat(userAnswer);
        if (isNaN(userNum)) return false;
        
        return Math.abs(userNum - question.answer) < 0.0001;
    },

    getTimeLimit: function(difficulty) {
        return this.difficulties[difficulty].timeLimit;
    },

    getScorePerQuestion: function(difficulty) {
        return this.difficulties[difficulty].scorePerQuestion;
    }
};

window.QuestionGenerator = QuestionGenerator;
