/// <reference types="bun" />
import { afterEach, describe, expect, mock, spyOn, test } from 'bun:test';
import { loadReleases, nestHeadings } from './releases';

const realFetch = globalThis.fetch;
const release = {
  tag_name: 'v1.0.3',
  published_at: '2026-09-24T10:00:00Z',
  body_html: '<h2>Fixes</h2>',
  html_url: 'https://github.com/mehradotdev/tackbok/releases/tag/v1.0.3',
};

/** Stands in for GitHub and records the headers each request sent. */
function stubGitHub(response: Response | Error) {
  const fetchMock = mock((_url: string | URL | Request, _init?: RequestInit) =>
    response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
  );
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return () => new Headers(fetchMock.mock.calls[0]?.[1]?.headers);
}

afterEach(() => {
  globalThis.fetch = realFetch;
  delete process.env.GITHUB_TOKEN;
  delete process.env.CHANGELOG_REQUIRE_RELEASES;
  mock.restore();
});

describe('loadReleases', () => {
  test('reads releases anonymously when no token is set', async () => {
    const sentHeaders = stubGitHub(Response.json([release]));
    const releases = await loadReleases();
    expect(releases?.map((r) => r.version)).toEqual(['1.0.3']);
    expect(releases?.[0]?.html).toBe('<h3>Fixes</h3>');
    expect(sentHeaders().has('Authorization')).toBe(false);
  });

  test('sends GITHUB_TOKEN when it is set', async () => {
    process.env.GITHUB_TOKEN = 'test-token';
    const sentHeaders = stubGitHub(Response.json([release]));
    await loadReleases();
    expect(sentHeaders().get('Authorization')).toBe('Bearer test-token');
    expect(sentHeaders().get('Accept')).toBe('application/vnd.github.html+json');
  });

  test('falls back to null when GitHub fails', async () => {
    spyOn(console, 'warn').mockImplementation(() => {});
    stubGitHub(new Response('rate limited', { status: 403 }));
    expect(await loadReleases()).toBeNull();
  });

  test('throws instead when releases are required', async () => {
    process.env.CHANGELOG_REQUIRE_RELEASES = '1';
    stubGitHub(new Response('rate limited', { status: 403 }));
    await expect(loadReleases()).rejects.toThrow('GitHub answered 403');
  });

  test('throws when releases are required and GitHub is unreachable', async () => {
    process.env.CHANGELOG_REQUIRE_RELEASES = '1';
    stubGitHub(new TypeError('fetch failed'));
    await expect(loadReleases()).rejects.toThrow('fetch failed');
  });
});

describe('nestHeadings', () => {
  test('moves h1-h5 one level down and leaves h6 and other tags alone', () => {
    expect(nestHeadings('<h1 id="a">A</h1><h5>B</h5><h6>C</h6><header>D</header>')).toBe(
      '<h2 id="a">A</h2><h6>B</h6><h6>C</h6><header>D</header>',
    );
  });
});
