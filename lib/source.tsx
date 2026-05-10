import {docs} from 'collections/server';
import {LoaderPlugin, loader} from 'fumadocs-core/source';
import {docsContentRoute, docsImageRoute, docsRoute} from './shared';
import {openapiPlugin, openapiSource} from "fumadocs-openapi/server";
import {openapi} from "@/lib/openapi";
import {lucideIconsPlugin} from "fumadocs-core/source/lucide-icons";

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader(
    {
        docs: docs.toFumadocsSource(),
        openapi: await openapiSource(openapi, {
            meta: {
                folderStyle: 'separator'
            },
            groupBy: 'tag'
        }),
    }, {
        baseUrl: docsRoute,
        plugins: [pageTreeCodeTitles(), lucideIconsPlugin(), openapiPlugin()],
    }
);

function pageTreeCodeTitles(): LoaderPlugin {
    return {
        transformPageTree: {
            file(node) {
                if (
                    typeof node.name === 'string' &&
                    (node.name.endsWith('()') || node.name.match(/^<\w+ \/>$/))
                ) {
                    return {
                        ...node,
                        name: (
                            <code key="0" className="text-[0.8125rem]">
                                {node.name}
                            </code>
                        ),
                    };
                }
                return node;
            },
        },
    };
}

export function getPageImage(page: (typeof source)['$inferPage']) {
    const segments = [...page.slugs, 'image.png'];

    return {
        segments,
        url: `${docsImageRoute}/${segments.join('/')}`,
    };
}

export function getPageMarkdownUrl(page: (typeof source)['$inferPage']) {
    const segments = [...page.slugs, 'content.md'];

    return {
        segments,
        url: `${docsContentRoute}/${segments.join('/')}`,
    };
}

export async function getLLMText(page: (typeof source)['$inferPage']) {
    if (page.type === 'openapi') {
        // e.g. return the stringified OpenAPI schema
        return JSON.stringify(page.data.getSchema().bundled, null, 2);
    }

    const processed = await page.data.getText('processed');

    return `# ${page.data.title} (${page.url})

${processed}`;
}
