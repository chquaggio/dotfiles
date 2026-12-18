-- remark.nvim: comment on code while reviewing, then export the comments to an AI agent
-- or a GitHub pending review (https://github.com/smnatale/remark.nvim). Needs Neovim 0.12+.
return {
  "smnatale/remark.nvim",
  cmd = {
    "RemarkComment",
    "RemarkComments",
    "RemarkEdit",
    "RemarkDelete",
    "RemarkDone",
    "RemarkView",
    "RemarkExport",
    "RemarkStart",
    "RemarkClear",
  },
  keys = {
    { "<leader>rc", "<cmd>RemarkComment<cr>", mode = { "n", "x" }, desc = "Remark: comment line(s)" },
    { "<leader>rf", "<cmd>RemarkComment!<cr>", desc = "Remark: comment file" },
    { "<leader>rd", "<cmd>RemarkDone<cr>", desc = "Remark: copy review" },
  },
  opts = {},
}
