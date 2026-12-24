import assert from 'node:assert/strict';
import { test } from 'node:test';
import { englishDescription, splitDescription, translationKey } from '../../src/lib/description-translation';
import { looksEnglish, translationProblems } from './checks';

const PT = 'Neste workshop vamos aprender a trabalhar com a máquina de costura, em 3 horas.';
const EN = 'In this workshop we will learn to work with the sewing machine, in 3 hours.';
const SESSION = 'Session 2 of 4. Course of 4 sessions: 1 Mar, 8 Mar, 15 Mar, 22 Mar (booked together).';

test('sessions of a course share one translation and keep their own session line', () => {
  const translations = new Map([[translationKey(PT), EN]]);
  assert.equal(splitDescription(`${SESSION}\n\n${PT}`).body, PT);
  assert.equal(englishDescription(`${SESSION}\n\n${PT}`, translations), `${SESSION}\n\n${EN}`);
  assert.equal(englishDescription(PT, translations), EN);
});

test('text without a translation is shown as it is', () => {
  const translations = new Map([[translationKey(PT), EN]]);
  assert.equal(englishDescription('Outro texto', translations), 'Outro texto');
  assert.equal(englishDescription(null, translations), null);
  assert.equal(englishDescription(SESSION, translations), SESSION);
});

test('tells English from Portuguese', () => {
  assert.equal(looksEnglish(EN), true);
  assert.equal(looksEnglish(PT), false);
  assert.equal(looksEnglish(''), true);
});

test('catches lost and invented numbers', () => {
  assert.deepEqual(translationProblems(PT, EN), []);
  assert.equal(translationProblems(PT, EN.replace('3', 'three')).length, 1);
  assert.equal(translationProblems(PT, EN.replace('3', '4')).length, 2);
  assert.equal(translationProblems(PT, ' ').length, 1);
});

test('catches a summary and an untranslated copy', () => {
  const long = PT.repeat(4);
  assert.match(translationProblems(long, EN)[0], /length/);
  assert.match(translationProblems(long, long)[0], /not in English/);
});
