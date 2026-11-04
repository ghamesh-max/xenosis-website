import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidEmail, validateContactForm, generateMailtoUrl } from './contact';

test('isValidEmail handles valid and invalid email addresses', () => {
  assert.equal(isValidEmail('test@xenosis.in'), true);
  assert.equal(isValidEmail('user.name+tag@domain.co.in'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail(''), false);
  assert.equal(isValidEmail('missing@domain'), false);
});

test('validateContactForm checks required fields properly', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'bad',
    projectType: '',
    message: 'short'
  });

  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.projectType);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Rahul Sharma',
    email: 'rahul@example.com',
    projectType: 'AI-Based Web Applications',
    message: 'We are planning to build a web application with custom AI search capability.'
  });

  assert.equal(valid.isValid, true);
  assert.equal(Object.keys(valid.errors).length, 0);
});

test('generateMailtoUrl builds correctly encoded mailto link', () => {
  const url = generateMailtoUrl({
    name: 'Anjali Verma',
    email: 'anjali@example.com',
    projectType: 'Agentic AI Development',
    message: 'Looking to automate invoice intake and compliance verification.'
  }, 'info@xenosis.in');

  assert.ok(url.startsWith('mailto:info%40xenosis.in?subject='));
  assert.ok(url.includes('Agentic%20AI%20Development'));
  assert.ok(url.includes('Anjali%20Verma'));
  assert.ok(url.includes('invoice%20intake'));
});
