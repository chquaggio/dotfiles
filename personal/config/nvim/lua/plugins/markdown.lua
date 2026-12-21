-- rumdl (lsp/rumdl.lua) lints and formats Markdown. The LazyVim markdown extra would also
-- install markdownlint-cli2 through Mason and run it through nvim-lint: both are removed here.
-- Function opts, because Mason's ensure_installed is extended across specs, never replaced.
return {
  {
    "mason-org/mason.nvim",
    opts = function(_, opts)
      opts.ensure_installed = vim.tbl_filter(function(tool)
        return tool ~= "markdownlint-cli2"
      end, opts.ensure_installed or {})
    end,
  },
  {
    "mfussenegger/nvim-lint",
    optional = true,
    opts = function(_, opts)
      opts.linters_by_ft = opts.linters_by_ft or {}
      opts.linters_by_ft.markdown = {}
    end,
  },
}
