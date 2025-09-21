import React, { useState } from 'react';

const PostfixEvaluator = () => {
  const [expression, setExpression] = useState('a b + c d + *');
  const [variables, setVariables] = useState('a=3, b=4, c=2, d=5');
  const [steps, setSteps] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Helper function to round to 2 decimal places
  const roundToTwo = (num) => {
    return Math.round((num + Number.EPSILON) * 100) / 100;
  };

  const parseVariables = (varString) => {
    const varMap = {};
    try {
      const pairs = varString.split(',').map(s => s.trim());
      for (let pair of pairs) {
        const [key, value] = pair.split('=').map(s => s.trim());
        if (key && value) {
          varMap[key] = parseFloat(value);
        }
      }
    } catch (e) {
      throw new Error('Invalid variable format. Use: a=1, b=2, c=3');
    }
    return varMap;
  };

  const isOperator = (token) => {
    return ['+', '-', '*', '/', '^', '%'].includes(token);
  };

  const performOperation = (op, operand2, operand1) => {
    let result;
    switch (op) {
      case '+': result = operand1 + operand2; break;
      case '-': result = operand1 - operand2; break;
      case '*': result = operand1 * operand2; break;
      case '/': 
        if (operand2 === 0) throw new Error('Division by zero');
        result = operand1 / operand2;
        break;
      case '^': result = Math.pow(operand1, operand2); break;
      case '%': result = operand1 % operand2; break;
      default: throw new Error(`Unknown operator: ${op}`);
    }
    // Round the result to 2 decimal places
    return roundToTwo(result);
  };

  const evaluatePostfix = () => {
    try {
      setError('');
      const tokens = expression.trim().split(/\s+/);
      const varMap = parseVariables(variables);
      const stack = [];
      const stepList = [];
      let stepNumber = 1;

      for (let token of tokens) {
        if (isOperator(token)) {
          if (stack.length < 2) {
            throw new Error(`Insufficient operands for operator '${token}'`);
          }
          
          const operand2 = stack.pop();
          const operand1 = stack.pop();
          const result = performOperation(token, operand2, operand1);
          
          stack.push(result);
          
          stepList.push({
            step: stepNumber++,
            token,
            value: `${operand1} ${token} ${operand2} = ${result}`,
            action: `Pop ${operand2}, Pop ${operand1}, Push ${result}`,
            stack: [...stack],
            isOperator: true
          });
        } else {
          let value;
          if (varMap.hasOwnProperty(token)) {
            value = varMap[token];
          } else if (!isNaN(parseFloat(token))) {
            value = parseFloat(token);
          } else {
            throw new Error(`Unknown variable: ${token}`);
          }
          
          stack.push(value);
          
          stepList.push({
            step: stepNumber++,
            token,
            value: value,
            action: `Push ${value}`,
            stack: [...stack],
            isOperator: false
          });
        }
      }

      if (stack.length !== 1) {
        throw new Error('Invalid expression: stack should contain exactly one element');
      }

      setSteps(stepList);
      setResult(roundToTwo(stack[0])); // Round final result too
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setResult(null);
    }
  };

  const clearAll = () => {
    setExpression('');
    setVariables('');
    setSteps([]);
    setResult(null);
    setError('');
  };

  const loadExample = () => {
    setExpression('a b + c d * /');
    setVariables('a=10, b=3, c=4, d=2');
    setSteps([]);
    setResult(null);
    setError('');
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
      padding: '20px' 
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '30px', color: 'white' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '10px' }}>
            🧮 Postfix Expression Evaluator
          </h1>
          {/* <p style={{ fontSize: '1.2rem', opacity: '0.9' }}>
            Enter any postfix expression and variable values (Results rounded to 2 decimal places)
          </p> */}
        </div>

        {/* Input Section */}
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.95)', 
          borderRadius: '15px', 
          padding: '30px', 
          marginBottom: '20px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)' 
        }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '20px', 
            marginBottom: '20px' 
          }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', fontSize: '1.1rem' }}>
                Postfix Expression:
              </label>
              <textarea
                value={expression}
                onChange={(e) => setExpression(e.target.value)}
                placeholder="Enter postfix expression (e.g., a b + c *)"
                style={{
                  width: '100%',
                  height: '80px',
                  padding: '12px',
                  border: '2px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontFamily: 'monospace',
                  resize: 'vertical'
                }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', fontSize: '1.1rem' }}>
                Variable Values:
              </label>
              <textarea
                value={variables}
                onChange={(e) => setVariables(e.target.value)}
                placeholder="Enter variables (e.g., a=2, b=3, c=4)"
                style={{
                  width: '100%',
                  height: '80px',
                  padding: '12px',
                  border: '2px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px',
                  resize: 'vertical'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            <button
              onClick={evaluatePostfix}
              style={{
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                background: 'linear-gradient(135deg, #4CAF50, #45a049)',
                color: 'white',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              ▶️ Evaluate
            </button>
            
            <button
              onClick={loadExample}
              style={{
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                background: 'linear-gradient(135deg, #2196F3, #1976D2)',
                color: 'white',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              📝 Load Example
            </button>
            
            <button
              onClick={clearAll}
              style={{
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                background: 'linear-gradient(135deg, #f44336, #d32f2f)',
                color: 'white',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              🗑️ Clear All
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div style={{
            background: '#ffebee',
            borderLeft: '4px solid #f44336',
            padding: '15px',
            marginBottom: '20px',
            borderRadius: '8px',
            color: '#c62828'
          }}>
            <h3 style={{ margin: '0 0 10px 0' }}>❌ Error:</h3>
            <p style={{ margin: 0 }}>{error}</p>
          </div>
        )}

        {/* Results */}
        {steps.length > 0 && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: '15px',
            overflow: 'hidden',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #9c27b0, #673ab7)',
              color: 'white',
              padding: '20px',
              fontSize: '1.5rem',
              fontWeight: 'bold'
            }}>
              📊 Step-by-Step Evaluation (Precision: 2 decimal places)
            </div>
            
            <div style={{ padding: '20px' }}>
              {steps.map((step) => (
                <div 
                  key={step.step}
                  style={{
                    background: step.isOperator ? '#ffebee' : '#e8f5e8',
                    padding: '15px',
                    margin: '10px 0',
                    borderRadius: '8px',
                    borderLeft: `4px solid ${step.isOperator ? '#f44336' : '#4CAF50'}`
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      background: step.isOperator ? '#f44336' : '#4CAF50',
                      color: 'white',
                      fontWeight: 'bold'
                    }}>
                      {step.step}
                    </span>
                    <strong style={{ fontFamily: 'monospace', fontSize: '1.2rem' }}>
                      {step.token}
                    </strong>
                    <span style={{ fontFamily: 'monospace' }}>
                      {step.value}
                    </span>
                    <span style={{ color: '#666' }}>
                      {step.action}
                    </span>
                    <code style={{
                      background: '#f0f0f0',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontFamily: 'monospace',
                      fontWeight: 'bold',
                      color: '#1976D2'
                    }}>
                      [{step.stack.map(val => typeof val === 'number' ? roundToTwo(val) : val).join(', ')}]
                    </code>
                  </div>
                </div>
              ))}
            </div>

            {result !== null && (
              <div style={{
                background: 'linear-gradient(135deg, #4CAF50, #45a049)',
                color: 'white',
                padding: '30px',
                textAlign: 'center',
                fontSize: '2rem',
                fontWeight: 'bold'
              }}>
                🎉 Final Result: {result}
              </div>
            )}
          </div>
        )}

        {/* Instructions */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.9)',
          borderRadius: '15px',
          padding: '20px',
          marginTop: '20px',
          boxShadow: '0 5px 15px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#333', marginBottom: '15px' }}>📖 Instructions:</h3>
          <div style={{ color: '#666', lineHeight: '1.6' }}>
            <p><strong>Postfix Expression:</strong> Enter tokens separated by spaces (e.g., "a b + c *")</p>
            <p><strong>Variables:</strong> Define variables with values (e.g., "a=3, b=4, c=5")</p>
            <p><strong>Operators:</strong> Supports +, -, *, /, ^ (power), % (modulo)</p>
            <p><strong>Numbers:</strong> You can also use direct numbers in expressions (e.g., "3 4 + 2 *")</p>
            <p><strong>Precision:</strong> All results are automatically rounded to 2 decimal places</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostfixEvaluator;