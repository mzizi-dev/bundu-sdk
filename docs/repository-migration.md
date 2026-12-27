# Repository and npm trusted publishing migration

The SDK's GitHub repository moves from `mzizi-dev/packages-npm` to
`mzizi-dev/bundu-sdk`. npm package names remain unchanged. Existing npm versions
and registry pins stay immutable; links in published historical release notes
can continue to point to their GitHub redirects.

## Cutover checklist

- [ ] Confirm no active release run or competing release PR; coordinate a short
      release freeze with the maintainers.
- [ ] Test this migration branch with the workspace's pinned pnpm version;
      verify the skills tarball and both marketplace catalogs.
- [ ] Record current trusted-publisher settings for the three existing npm
      packages (organization, repository, workflow, allowed actions and any
      environment). Do not disclose credentials.
- [ ] Rename the existing repository in GitHub settings; do not create a new
      repository or change its visibility, secrets, protections, tags or history.
- [ ] Rebind trusted publishers for `@bundu/ui`, `@bundu/server` and
      `@bundu/identity` to organization `mzizi-dev`, repository `bundu-sdk`,
      workflow `release.yml`, no environment, allow direct publish. Use
      `npm trust list <package>` and `npm trust github <package> --repo mzizi-dev/bundu-sdk --file release.yml --allow-publish`
      after authenticating as a package owner. Where an old association prevents the
      new one, revoke the old ID and immediately add the new one during the freeze.
      Verify the result; never introduce npm tokens to CI.
- [ ] Update active downstream git URLs, source references, automation and any
      marketplace registration. Do not change npm dependency names. The old GitHub
      URL redirect is not a permanent dependency.
- [ ] Merge the migration only after review, green checks and the existing
      publisher bindings are verified. Use the owner-authenticated manual first
      publish for `@bundu/skills` from the reviewed release tree, as described in
      the root README. Set its publisher to the new repository and require 2FA
      without tokens, then run the normal release workflow on main to tag and
      generate notes. Verify the distribution and publisher, and resume releases.

The existing `@bundu/identity@0.1.0` remains published. No existing package
versions are bumped simply for repository metadata changes. If an existing
binding cannot be migrated, stop the release cutover and restore the original
repository name and verified publisher bindings before resuming releases.
