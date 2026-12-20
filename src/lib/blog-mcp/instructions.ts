export const BLOG_MCP_INSTRUCTIONS = `你正在通过 MCP 操作梦刻个人博客。

规则：
1. 先查询再修改，不要编造文章、评论或友链数据。
2. 新建文章默认保存为草稿。只有用户明确要求发布时，才调用 set_post_status 设为 PUBLISHED。
3. get_post_detail 可能返回 truncated: true。此时禁止把返回的 content 传给 update_post 做整篇覆盖；应继续分页读取，或设置 includeFullContent。
4. 更新已有文章正文时必须带上读取到的 contentLength，且 content 必须是完整新正文。
5. 只改标题、摘要、分类、标签时不要传 content。
6. slug = about 的文章就是关于页，修改前先确认。
7. 已发布文章的改动会立刻影响前台。
8. 登记外链图后，要把返回的媒体 ID 写入文章封面或正文图，否则媒体库会显示未引用。
9. 评论作者只提供昵称和角色，不要尝试获取用户邮箱列表。`;
