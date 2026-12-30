import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  closestCommand,
  commands,
  completeInput,
  runCommand,
  type CommandContext,
} from './commands.ts';

function run(input: string) {
  const calls: string[] = [];
  const context: CommandContext = {
    print: (...lines) =>
      lines.forEach((line) => {
        if (!line.input) calls.push(`print ${line.text}`);
      }),
    clear: () => calls.push('clear'),
    setShape: (name) => calls.push(`shape ${name}`),
    toggleMotion: () => {
      calls.push('motion');
      return true;
    },
    goTo: (id) => calls.push(`goTo ${id}`),
    openLink: (href) => calls.push(`link ${href}`),
    ask: (question) => calls.push(`ask ${question}`),
  };
  runCommand(input, context);
  return calls;
}

test('every command runs without an argument', () => {
  for (const { name } of commands) assert.ok(run(name).length > 0, name);
});

test('commands reach the page', () => {
  assert.ok(run('shape torus').includes('shape torus'));
  assert.ok(run('  SHAPE Eight ').includes('shape eight'));
  assert.ok(run('open hazri').includes('goTo project-hazri'));
  assert.ok(run('open the buff').includes('goTo project-the-buff'));
  assert.ok(run('open buff').includes('goTo project-the-buff'));
  assert.deepEqual(run('ask Who is  he?'), ['ask Who is  he?']);
  assert.ok(run('resume').includes('link /Uneeb-Bhatti-Resume.pdf'));
  assert.ok(run('motion').includes('motion'));
  assert.deepEqual(run('   '), []);
});

test('bad input is explained', () => {
  assert.match(run('open nothing')[0], /No project called "nothing"/);
  assert.match(run('shape cube')[0], /I can't draw "cube"/);
  assert.match(run('halp')[0], /Did you mean "help"/);
  assert.match(run('constructor')[0], /I don't know "constructor"/);
  assert.equal(closestCommand('projcts'), 'projects');
  assert.equal(closestCommand('x'.repeat(5000)), undefined);
});

test('Tab completes only when it changes the text', () => {
  assert.equal(completeInput('sh'), 'shape ');
  assert.equal(completeInput('shape to'), 'shape torus');
  assert.equal(completeInput('open ha'), 'open hazri');
  assert.equal(completeInput('hel'), 'help');
  for (const input of [
    '',
    '  ',
    'help',
    'shape ',
    'shape torus',
    'zzz',
    'ask hi',
  ]) {
    assert.equal(completeInput(input), null, input);
  }
});
