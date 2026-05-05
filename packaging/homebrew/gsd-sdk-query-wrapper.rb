class GsdSdkQueryWrapper < Formula
  desc "Compatibility wrapper for gsd-sdk query commands"
  homepage "https://github.com/phoenix-lib/gsd-sdk-query-wrapper"
  url "https://registry.npmjs.org/@phoenix-lib/gsd-sdk-query-wrapper/-/gsd-sdk-query-wrapper-__VERSION__.tgz"
  sha256 "__SHA256__"
  license "MIT"

  depends_on "node"

  def install
    libexec.install Dir["*"]
    bin.write_exec_script libexec/"bin/gsd-sdk.mjs"
  end

  test do
    output = shell_output("#{bin}/gsd-sdk query 2>&1", 1)
    assert_match "Usage: gsd-sdk query <command> [args]", output
  end
end
