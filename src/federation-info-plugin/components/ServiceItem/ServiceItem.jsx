import React from 'react'
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView'
import { TreeItem, treeItemClasses } from '@mui/x-tree-view/TreeItem'
import { Box } from '@mui/material'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlineOutlined'
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutlineOutlined'
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked'

import ExternalLabel from '../ExternalLabel/ExternalLabel'
import FieldInput from '../FieldInput/FieldInput'
import KeyLabel from '../KeyLabel/KeyLabel'
import ExtendsLabel from '../ExtendsLabel/ExtendsLabel'
import { usePluginState } from '../../context/PluginState'

const FieldFlexbox = ({ children }) => (
  <Box
    sx={{
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 0.5
    }}
  >
    {children}
  </Box>
)

const ServiceGraphqlField = ({ field, isKey = false }) => (
  <FieldFlexbox>
    <Box>
      {field.name}
      <FieldInput field={field} />
      {field.typeString ? `: ${field.typeString}` : ''}
    </Box>
    {isKey && <KeyLabel />}
    <ExternalLabel field={field} />
  </FieldFlexbox>
)

const ServiceGraphqFieldTypeName = ({ type }) => (
  <FieldFlexbox>
    {type.name}
    <ExtendsLabel type={type} />
  </FieldFlexbox>
)

const ServiceItemTree = props => (
  <TreeItem
    {...props}
    sx={{
      [`& .${treeItemClasses.content}`]: { paddingY: 1 }
    }}
  />
)

const ServiceGraphqlType = ({ type, serviceName }) => {
  const itemValues = Object.values(type.itemsMap)
  return (
    <ServiceItemTree
      itemId={`${serviceName}-${type.name}`}
      label={<ServiceGraphqFieldTypeName type={type} />}
    >
      {itemValues.map((field, index) => {
        const itemId = `${serviceName}-${type.name}-${index}`
        const isKey = type?.key?.find(key => key.value === field.name)
        return (
          <ServiceItemTree
            itemId={itemId}
            key={index}
            label={<ServiceGraphqlField field={field} isKey={isKey} />}
          />
        )
      })}
    </ServiceItemTree>
  )
}

/**
 * @param {Object} props.supportedItemsMap GraphQL definitions exposed by the service and supported by the plugin
 * @param {string} props.serviceName name of the service
 * @param {Object} props.sx MaterialUI property that allows defining system overrides as well as additional CSS styles
 *
 * @returns {JSX.Element}
 */
const ServiceItem = ({ supportedItemsMap, serviceName, sx }) => {
  const { openServiceTreeNodes, setOpenServiceTreeNodes } = usePluginState()

  const handleExpandedItemsChange = (event, itemIds) => {
    setOpenServiceTreeNodes(itemIds)
  }

  return (
    <SimpleTreeView
      slots={{
        collapseIcon: RemoveCircleOutlineIcon,
        expandIcon: AddCircleOutlineIcon,
        endIcon: RadioButtonUncheckedIcon
      }}
      sx={sx}
      expandedItems={openServiceTreeNodes}
      onExpandedItemsChange={handleExpandedItemsChange}
    >
      {supportedItemsMap.map(type => (
        <ServiceGraphqlType
          key={type.name}
          type={type}
          serviceName={serviceName}
        />
      ))}
    </SimpleTreeView>
  )
}

export default ServiceItem
